export type Lane = 'top' | 'jungle' | 'mid' | 'adc' | 'support'
export type TeamSide = 'blue' | 'red'

export interface Player {
  id: string
  name: string
  tier: string
}

export interface PoolPlayer extends Player {
  lane: Lane
}

export interface LaneSlot {
  lane: Lane
  player: Player
}

export interface MatchTeams {
  blue: LaneSlot[]
  red: LaneSlot[]
}

export const TEAMS: { key: TeamSide; label: string; color: string }[] = [
  { key: 'blue', label: '블루팀', color: '#4a90d9' },
  { key: 'red', label: '레드팀', color: '#d94a4a' },
]

export const LANES: { key: Lane; label: string; color: string }[] = [
  { key: 'top', label: '탑', color: '#e74c3c' },
  { key: 'jungle', label: '정글', color: '#27ae60' },
  { key: 'mid', label: '미드', color: '#3498db' },
  { key: 'adc', label: '원딜', color: '#f39c12' },
  { key: 'support', label: '서폿', color: '#9b59b6' },
]

export const TIERS = [
  '아이언',
  '브론즈',
  '실버',
  '골드',
  '플래',
  '에메',
  '다이아',
  '마스터',
  '마스터300+',
  '마스터600+',
  '마스터900+',
  '그마',
  '챌린저',
]

export function createEmptyPlayer(): Player {
  return { id: crypto.randomUUID(), name: '', tier: '골드' }
}

export function createDefaultTeam(): LaneSlot[] {
  return LANES.map((lane) => ({
    lane: lane.key,
    player: createEmptyPlayer(),
  }))
}

export function createDefaultMatch(): MatchTeams {
  return {
    blue: createDefaultTeam(),
    red: createDefaultTeam(),
  }
}

export function getLaneLabel(lane: Lane): string {
  return LANES.find((l) => l.key === lane)!.label
}
