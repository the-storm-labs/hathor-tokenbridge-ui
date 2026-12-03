// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import {
  mountMaintenance,
  MAINTENANCE_BANNER_ID,
  TRANSFER_BUTTON_IDS,
} from './maintenance.component'

const MESSAGE = 'The bridge is under maintenance. New transfers are paused.'
const button = (id: string) => document.getElementById(id) as HTMLButtonElement
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('mountMaintenance', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <nav></nav>
      <button id="approve"></button>
      <button id="deposit"></button>
      <button id="htrSendBtn"></button>
      <button id="claim-1"></button>
    `
    delete document.documentElement.dataset.maintenance
  })

  it('puts the banner first on the page', () => {
    mountMaintenance(document, MESSAGE)
    const banner = document.getElementById(MAINTENANCE_BANNER_ID)
    expect(document.body.firstElementChild).toBe(banner)
    expect(banner?.textContent).toBe('Under maintenance. New transfers are paused.')
    expect(document.documentElement.dataset.maintenance).toBe('true')
  })

  it('does not add a second banner when mounted twice', () => {
    mountMaintenance(document, MESSAGE)
    mountMaintenance(document, MESSAGE)
    expect(document.querySelectorAll(`#${MAINTENANCE_BANNER_ID}`)).toHaveLength(1)
  })

  it('disables every transfer button and leaves the others alone', () => {
    mountMaintenance(document, MESSAGE)
    for (const id of TRANSFER_BUTTON_IDS) expect(button(id).disabled).toBe(true)
    expect(button('claim-1').disabled).toBe(false)
  })

  it('disables a transfer button again when a form re-enables it', async () => {
    mountMaintenance(document, MESSAGE)
    button('deposit').disabled = false
    button('htrSendBtn').disabled = false
    await flush()
    expect(button('deposit').disabled).toBe(true)
    expect(button('htrSendBtn').disabled).toBe(true)
  })
})
