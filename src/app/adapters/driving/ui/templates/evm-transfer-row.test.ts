import { describe, it, expect } from 'vitest'
import { evmTransferRow, type EvmTransferRowData } from './evm-transfer-row'

const CONTEXT = {
  currentBlock: 1_000,
  confirmations: 900,
  secondsPerBlock: 0.25,
  explorer: 'https://arbiscan.io',
  signaturesRequired: 4,
  hathorExplorer: 'https://explorer.hathor.network',
}

const transfer = (over: Partial<EvmTransferRowData> = {}): EvmTransferRowData => ({
  transactionHash: '0x' + 'ab'.repeat(32),
  blockNumber: 50,
  amount: '3',
  tokenFrom: 'USDC',
  ...over,
})

const federation = (over: Record<string, unknown> = {}) => ({
  signatures: 0,
  hathorFederationStatus: null,
  delivered: false,
  deliveryTxId: null,
  ...over,
})

describe('evmTransferRow date and receiver', () => {
  const utc = (date: Date) => date.toISOString().slice(0, 16).replace('T', ' ')

  it('shows when the transfer was made, in place of the block number', () => {
    const html = evmTransferRow(transfer({ sentAt: '2026-10-06T00:08:42.000Z' }), {
      ...CONTEXT,
      formatDate: utc,
    })
    expect(html).toContain('2026-10-06 00:08')
    expect(html).not.toContain('>50<')
  })

  it('shows a dash for a record with no date, or an unreadable one', () => {
    expect(evmTransferRow(transfer(), CONTEXT)).toContain('<td class="align-middle">—</td>')
    expect(evmTransferRow(transfer({ sentAt: 'garbage' }), CONTEXT)).not.toContain('Invalid')
  })

  it('links the Hathor receiver, shortened, to the explorer', () => {
    const html = evmTransferRow(
      transfer({ receiver: 'HUr3CDnARXtYj68xbM6xDuFLBu3Jyt1Pz3' }),
      CONTEXT,
    )
    expect(html).toContain(
      'https://explorer.hathor.network/address/HUr3CDnARXtYj68xbM6xDuFLBu3Jyt1Pz3',
    )
    expect(html).toContain('HUr3CD...1Pz3')
  })
})

describe('evmTransferRow status', () => {
  it('counts down the Arbitrum confirmations, with the time left', () => {
    const html = evmTransferRow(transfer({ blockNumber: 900 }), CONTEXT)
    expect(html).toContain('Confirming on Arbitrum')
    expect(html).toContain('mins')
  })

  it('waits for the federation once confirmed', () => {
    expect(evmTransferRow(transfer(), CONTEXT)).toContain('Waiting for the federation')
  })

  it('shows the Hathor signatures with the same meter as the other direction', () => {
    const html = evmTransferRow(
      transfer({
        federation: federation({ hathorFederationStatus: 'ProposalSigned', signatures: 2 }),
      }),
      CONTEXT,
    )
    expect(html).toContain('Signing on Hathor')
    expect(html).toContain('2/4')
  })

  it('shows a failed push as delayed, not failed', () => {
    const html = evmTransferRow(
      transfer({ federation: federation({ hathorFederationStatus: 'TransactionFailed' }) }),
      CONTEXT,
    )
    expect(html).toContain('Delayed')
    expect(html).not.toContain('Failed')
  })

  it('links a delivered transfer to its Hathor transaction', () => {
    const html = evmTransferRow(
      transfer({ federation: federation({ delivered: true, deliveryTxId: '00bf68c99dc4aa11' }) }),
      CONTEXT,
    )
    expect(html).toContain('Delivered')
    expect(html).toContain('https://explorer.hathor.network/transaction/00bf68c99dc4aa11')
    expect(html).toContain('View on Hathor')
    // The id only in the link's href, never as text.
    expect(html.replace(/href="[^"]*"/g, '')).not.toContain('00bf68')
  })
})

describe('evmTransferRow amount', () => {
  it('puts the number and the symbol in separate boxes, so rows line up', () => {
    const html = evmTransferRow(transfer({ amount: '1', tokenFrom: 'aHTR' }), CONTEXT)
    expect(html).toContain(
      '<span class="amount-value">1.00</span> <span class="amount-symbol">aHTR</span>',
    )
  })
})

describe('evmTransferRow with values it did not choose', () => {
  // Every field of a record comes from outside the page. The destination in
  // particular is free text on the EVM side: whatever the sender typed.
  const MARKUP = '"><img src=x onerror=alert(1)>'

  it('shows them as text, never as markup', () => {
    const html = evmTransferRow(
      transfer({
        transactionHash: `0xabcdef${MARKUP}`,
        receiver: `H${MARKUP}`,
        tokenFrom: `<b>USDC</b>`,
        amount: `<i>3</i>`,
        federation: federation({ delivered: true, deliveryTxId: MARKUP }),
      }),
      CONTEXT,
    )

    expect(html).not.toContain('<img')
    expect(html).not.toContain('<b>')
    expect(html).not.toContain('<i>3')
    expect(html).toContain('&lt;b&gt;USDC&lt;/b&gt;')
  })

  it('cannot break out of a link or a tooltip', () => {
    const html = evmTransferRow(transfer({ receiver: 'H" onmouseover="alert(1)' }), CONTEXT)

    expect(html).not.toContain('" onmouseover="')
    expect(html).toContain('title="H&quot; onmouseover=&quot;alert(1)"')
  })

  it('leaves an ordinary row exactly as it was', () => {
    const receiver = 'HEdGWy3vQbAY6aEhZBGzwFLPAh4jbpEnTP'
    const html = evmTransferRow(transfer({ receiver }), CONTEXT)

    expect(html).toContain(`href="https://arbiscan.io/tx/${'0x' + 'ab'.repeat(32)}"`)
    expect(html).toContain(`href="https://explorer.hathor.network/address/${receiver}"`)
    expect(html).toContain('<span class="amount-symbol">USDC</span>')
  })
})
