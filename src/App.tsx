import { useState, type CSSProperties } from 'react'
import { formatTeamCopyText, formatWinnerCopyText, getTeamTotalScore } from './formatTeam'
import {
  LANES,
  TEAMS,
  TIERS,
  createDefaultMatch,
  type Lane,
  type MatchTeams,
  type PoolPlayer,
  type TeamSide,
} from './types'
import './App.css'

function TeamPlayerCells({
  player,
  teamColor,
  laneLabel,
  poolCount,
  onUpdate,
  onSwap,
  onRandom,
}: {
  player: { name: string; tier: string }
  teamColor: string
  laneLabel: string
  poolCount: number
  onUpdate: (field: 'name' | 'tier', value: string) => void
  onSwap: () => void
  onRandom: () => void
}) {
  return (
    <div className="team-cells" style={{ '--team-color': teamColor } as CSSProperties}>
      <div className="input-cell">
        <input
          type="text"
          placeholder="닉네임"
          value={player.name}
          onChange={(e) => onUpdate('name', e.target.value)}
        />
      </div>
      <div className="input-cell">
        <select value={player.tier} onChange={(e) => onUpdate('tier', e.target.value)}>
          {TIERS.map((tier) => (
            <option key={tier} value={tier}>
              {tier}
            </option>
          ))}
        </select>
      </div>
      <div className="action-cell">
        <button type="button" className="btn-change" onClick={onSwap} title="같은 라인 상대팀과 교체">
          변경
        </button>
        <button
          type="button"
          className="btn-random"
          onClick={onRandom}
          disabled={poolCount === 0}
          title={`${laneLabel} 대기 인원에서 랜덤 배정 (${poolCount}명)`}
        >
          🎲
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [match, setMatch] = useState<MatchTeams>(createDefaultMatch)
  const [pool, setPool] = useState<PoolPlayer[]>([])

  const [poolName, setPoolName] = useState('')
  const [poolTier, setPoolTier] = useState('골드')
  const [poolLane, setPoolLane] = useState<Lane>('top')
  const [copyMessage, setCopyMessage] = useState('')

  const poolByLane = (lane: Lane) => pool.filter((p) => p.lane === lane && p.name.trim())

  const updateSlot = (team: TeamSide, lane: Lane, field: 'name' | 'tier', value: string) => {
    setMatch((prev) => ({
      ...prev,
      [team]: prev[team].map((slot) =>
        slot.lane === lane ? { ...slot, player: { ...slot.player, [field]: value } } : slot,
      ),
    }))
  }

  const swapLanePlayers = (lane: Lane) => {
    setMatch((prev) => {
      const bluePlayer = prev.blue.find((s) => s.lane === lane)!.player
      const redPlayer = prev.red.find((s) => s.lane === lane)!.player

      return {
        blue: prev.blue.map((slot) =>
          slot.lane === lane
            ? { ...slot, player: { ...redPlayer, id: crypto.randomUUID() } }
            : slot,
        ),
        red: prev.red.map((slot) =>
          slot.lane === lane
            ? { ...slot, player: { ...bluePlayer, id: crypto.randomUUID() } }
            : slot,
        ),
      }
    })
  }

  const addToPool = () => {
    const name = poolName.trim()
    if (!name) return
    setPool((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name, tier: poolTier, lane: poolLane },
    ])
    setPoolName('')
  }

  const removeFromPool = (id: string) => {
    setPool((prev) => prev.filter((p) => p.id !== id))
  }

  const assignFromPool = (team: TeamSide, lane: Lane, selected: PoolPlayer) => {
    const current = match[team].find((s) => s.lane === lane)!.player

    setMatch((prev) => ({
      ...prev,
      [team]: prev[team].map((slot) =>
        slot.lane === lane
          ? {
              ...slot,
              player: {
                id: crypto.randomUUID(),
                name: selected.name,
                tier: selected.tier,
              },
            }
          : slot,
      ),
    }))

    setPool((prev) => {
      const withoutSelected = prev.filter((p) => p.id !== selected.id)
      if (current.name.trim()) {
        return [
          ...withoutSelected,
          { id: crypto.randomUUID(), name: current.name, tier: current.tier, lane },
        ]
      }
      return withoutSelected
    })
  }

  const randomizeLane = (team: TeamSide, lane: Lane) => {
    const candidates = poolByLane(lane)
    if (candidates.length === 0) return
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    assignFromPool(team, lane, pick)
  }

  const copyToClipboard = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyMessage(message)
      setTimeout(() => setCopyMessage(''), 2000)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopyMessage(message)
      setTimeout(() => setCopyMessage(''), 2000)
    }
  }

  const copyTeams = async () => {
    await copyToClipboard(formatTeamCopyText(match), '팀 구성 복사 완료!')
  }

  const copyWinnerTeam = async (teamIndex: number) => {
    await copyToClipboard(
      formatWinnerCopyText(match, teamIndex),
      `${teamIndex + 1}팀 승리 문구 복사 완료!`,
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1>내전 팀 짜기</h1>
        <p>라인별로 블루팀 · 레드팀 두 칸에 이름과 티어를 입력하세요.</p>
      </header>

      <main className="main">
        <section className="team-section">
          <div className="team-table">
            <div className="table-head table-head-teams">
              <span className="head-lane">라인</span>
              {TEAMS.map((team) => (
                <span
                  key={team.key}
                  className="head-team"
                  style={{ '--team-color': team.color } as CSSProperties}
                >
                  {team.label}
                </span>
              ))}
            </div>
            <div className="table-subhead">
              <span />
              {TEAMS.map((team) => (
                <div key={team.key} className="subhead-cols">
                  <span>이름</span>
                  <span>티어</span>
                  <span>변경</span>
                </div>
              ))}
            </div>

            {LANES.map((lane) => {
              const lanePoolCount = poolByLane(lane.key).length
              return (
                <div
                  key={lane.key}
                  className="table-row"
                  style={{ '--lane-color': lane.color } as CSSProperties}
                >
                  <div className="lane-cell">
                    <span className="lane-badge">{lane.label}</span>
                  </div>
                  {TEAMS.map((team) => {
                    const slot = match[team.key].find((s) => s.lane === lane.key)!
                    return (
                      <TeamPlayerCells
                        key={team.key}
                        player={slot.player}
                        teamColor={team.color}
                        laneLabel={lane.label}
                        poolCount={lanePoolCount}
                        onUpdate={(field, value) => updateSlot(team.key, lane.key, field, value)}
                        onSwap={() => swapLanePlayers(lane.key)}
                        onRandom={() => randomizeLane(team.key, lane.key)}
                      />
                    )
                  })}
                </div>
              )
            })}

            <div className="table-footer">
              <span className="footer-label">총합</span>
              {TEAMS.map((team, index) => (
                <div
                  key={team.key}
                  className="team-total"
                  style={{ '--team-color': team.color } as CSSProperties}
                >
                  <span className="team-total-label">{index + 1}팀</span>
                  <span className="team-total-score">{getTeamTotalScore(match, team.key)}점</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="pool-section">
          <h2>대기 풀</h2>
          <p className="pool-desc">
            라인별로 후보를 등록해 두면, 해당 라인 🎲 버튼으로만 랜덤 배정됩니다.
          </p>

          <div className="pool-add">
            <input
              type="text"
              placeholder="닉네임"
              value={poolName}
              onChange={(e) => setPoolName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addToPool()}
            />
            <div className="pool-add-row">
              <select
                className="pool-lane-select"
                value={poolLane}
                onChange={(e) => setPoolLane(e.target.value as Lane)}
              >
                {LANES.map((lane) => (
                  <option key={lane.key} value={lane.key}>
                    {lane.label}
                  </option>
                ))}
              </select>
              <select value={poolTier} onChange={(e) => setPoolTier(e.target.value)}>
                {TIERS.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" className="btn-add" onClick={addToPool}>
              추가
            </button>
          </div>

          {pool.length === 0 ? (
            <p className="pool-empty">등록된 팀원이 없습니다.</p>
          ) : (
            <ul className="pool-list">
              {pool.map((player) => {
                const laneInfo = LANES.find((l) => l.key === player.lane)!
                return (
                  <li key={player.id} className="pool-item">
                    <span
                      className="pool-lane-badge"
                      style={{ '--lane-color': laneInfo.color } as CSSProperties}
                    >
                      {laneInfo.label}
                    </span>
                    <span className="pool-name">{player.name}</span>
                    <span className="pool-tier">{player.tier}</span>
                    <button
                      type="button"
                      className="btn-remove"
                      onClick={() => removeFromPool(player.id)}
                      aria-label={`${player.name} 삭제`}
                    >
                      ×
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="pool-summary">
            {LANES.map((lane) => {
              const count = poolByLane(lane.key).length
              return (
                <span
                  key={lane.key}
                  className="pool-summary-item"
                  style={{ '--lane-color': lane.color } as CSSProperties}
                >
                  {lane.label} {count}
                </span>
              )
            })}
          </div>

          <button type="button" className="btn-copy" onClick={copyTeams}>
            팀 구성 복사
          </button>

          <button type="button" className="btn-reset" onClick={() => setMatch(createDefaultMatch())}>
            팀 초기화
          </button>

          <div className="winner-actions">
            <button type="button" className="btn-win btn-win-1" onClick={() => copyWinnerTeam(0)}>
              1팀 승리
            </button>
            <button type="button" className="btn-win btn-win-2" onClick={() => copyWinnerTeam(1)}>
              2팀 승리
            </button>
          </div>

          {copyMessage && <p className="copy-feedback">{copyMessage}</p>}
        </aside>
      </main>
    </div>
  )
}
