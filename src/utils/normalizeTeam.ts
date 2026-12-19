import {canonicalOpponent, normalizeKey} from '../../scripts/lib/folderName.mjs'

// Use the photo sync's aliases, plus the short names in the European fixture feed.
export function normalizeTeam(name: string): string {
  const key = normalizeKey(canonicalOpponent(name).opponent)
  if (key === 'paris') return 'psg'
  if (key === 'b dortmund') return 'borussia dortmund'
  return key
}
