import { LANES, TEAMS, TIERS, type MatchTeams, type TeamSide } from './types'

export function getTierScore(tier: string): number {
  const idx = TIERS.indexOf(tier)
  return idx >= 0 ? idx + 1 : 0
}

export function getTeamTotalScore(match: MatchTeams, team: TeamSide): number {
  return match[team].reduce((sum, slot) => {
    if (!slot.player.name.trim()) return sum
    return sum + getTierScore(slot.player.tier)
  }, 0)
}

export function formatTeamCopyText(match: MatchTeams): string {
  const blocks = TEAMS.map((team, index) => {
    const slots = match[team.key]
    const total = getTeamTotalScore(match, team.key)

    const lines = LANES.map((lane) => {
      const slot = slots.find((s) => s.lane === lane.key)!
      const name = slot.player.name.trim() || '-'
      const score = slot.player.name.trim() ? getTierScore(slot.player.tier) : 0
      return `${lane.label} ${name} / ${score}`
    })

    return [`【${index + 1}팀】 총점 ${total}`, ...lines].join('\n')
  })

  return blocks.join('\n\n')
}

export function formatWinnerCopyText(match: MatchTeams, teamIndex: number): string {
  const team = TEAMS[teamIndex]
  const slots = match[team.key]
  const total = getTeamTotalScore(match, team.key)

  const lines = LANES.map((lane) => {
    const slot = slots.find((s) => s.lane === lane.key)!
    const name = slot.player.name.trim() || '-'
    const score = slot.player.name.trim() ? getTierScore(slot.player.tier) : 0
    return `${lane.label} ${name} / ${score}`
  })

  return [`【${teamIndex + 1}팀 승리!】`, `총점 ${total}`, ...lines].join('\n')
}
