export interface SocmedPillarItem {
  id: number
  account_id?: number | null
  account?: {
    id: number
    platform: string
    account_name: string
    account_handle: string
  } | null
  name: string
  code: string
  description?: string | null
  target_quota: number
  color: string
  is_active: boolean
}

export interface SocmedAccountItem {
  id: number
  platform: string
  account_name: string
  account_handle: string
  is_active?: boolean
}

/**
 * Filter active content pillars for a selected social media account.
 * Falls back to unassigned legacy pillars (account_id == null) only when the account has no dedicated pillars yet.
 */
export function filterPillarsByAccount(
  pillars: SocmedPillarItem[],
  accountId: number | string | null | undefined,
  platform?: string,
  accounts?: SocmedAccountItem[],
  allowLegacyFallback: boolean = true
): SocmedPillarItem[] {
  const active = (pillars || []).filter(p => p.is_active !== false)

  if (accountId !== null && accountId !== undefined && accountId !== '' && accountId !== 'all') {
    const numId = Number(accountId)
    const specific = active.filter(p => Number(p.account_id) === numId)
    if (specific.length > 0 || !allowLegacyFallback) {
      return specific
    }
    return active.filter(p => p.account_id == null)
  }

  if (platform && platform !== 'all' && Array.isArray(accounts) && accounts.length > 0) {
    const plat = platform.toLowerCase()
    const matchingAccountIds = new Set(
      accounts
        .filter(a => a.platform?.toLowerCase() === plat)
        .map(a => Number(a.id))
    )
    const scoped = active.filter(
      p => p.account_id == null || matchingAccountIds.has(Number(p.account_id))
    )
    if (scoped.length > 0) {
      return scoped
    }
  }

  return active
}

export function formatPillarLabel(pillar: SocmedPillarItem): string {
  return pillar.account?.account_handle
    ? `${pillar.name} (${pillar.account.account_handle})`
    : pillar.name
}
