import type { Deployment } from '../domain/model/deployment'

/**
 * Deployments where new transfers are paused. The page still loads, connects
 * wallets and shows (and refreshes) the transfer history; only the actions
 * that start a transfer are blocked, and a banner says why.
 *
 * Flip a value back to `false` and deploy to resume.
 */
export const MAINTENANCE: Readonly<Record<Deployment, boolean>> = {
  mainnet: false,
  testnet: false,
  'testnet-arb': false,
}

export const MAINTENANCE_MESSAGE =
  'The bridge is under maintenance. New transfers are temporarily paused; your transfer history is still available.'
