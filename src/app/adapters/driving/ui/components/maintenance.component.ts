/**
 * Maintenance mode: a banner at the top of the page, and the buttons that start
 * a transfer held disabled.
 *
 * The forms enable and disable their own buttons as the user types, so a
 * one-off `disabled = true` would be undone by the next keystroke. Each button
 * is watched instead, and put back the moment anything re-enables it. This is
 * the visible half; the use cases behind those buttons are also refused in
 * composition/ui.ts, so nothing is sent even if a button were somehow pressed.
 */

/** ARB→HTR approve and cross, and HTR→ARB send. Claims stay available. */
export const TRANSFER_BUTTON_IDS = ['approve', 'deposit', 'htrSendBtn'] as const

export const MAINTENANCE_BANNER_ID = 'maintenanceBanner'

export function mountMaintenance(root: Document, message: string): void {
  root.documentElement.dataset.maintenance = 'true'
  showBanner(root, message)

  const View = root.defaultView
  for (const id of TRANSFER_BUTTON_IDS) {
    const button = root.getElementById(id) as HTMLButtonElement | null
    if (!button) continue
    button.disabled = true
    button.title = message
    if (!View) continue
    new View.MutationObserver(() => {
      if (!button.disabled) button.disabled = true
    }).observe(button, { attributes: true, attributeFilter: ['disabled'] })
  }
}

function showBanner(root: Document, message: string): void {
  if (root.getElementById(MAINTENANCE_BANNER_ID)) return
  const banner = root.createElement('div')
  banner.id = MAINTENANCE_BANNER_ID
  banner.className = 'maintenance-banner'
  banner.setAttribute('role', 'alert')
  const title = root.createElement('strong')
  title.textContent = 'Under maintenance. '
  banner.append(title, message.replace(/^The bridge is under maintenance\.\s*/, ''))
  root.body.prepend(banner)
}
