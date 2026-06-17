import { useRef, useState, type MouseEvent } from 'react'
import { useButtonClickLogger } from 'tennis-helper'
import './App.css'
import type { PlayerName } from './TennisGame.ts'
import {
  PLAYERS,
  applyPointAwards,
  createTrackedGame,
  formatScore,
  type PointAward,
  resetTrackedGame,
  type TrackedGame,
} from './trackedGames.ts'

const BUTTON_CLICK_LOG_STORAGE_KEY = 'ai-tenis-tracker:button-click-events'
const REWARD_CLICK_MIN = 4
const REWARD_CLICK_MAX = 9
const BONUS_POINT_CLICK_MIN = 5
const BONUS_POINT_CLICK_MAX = 12
const RANDOM_REWARD_GIF_URL =
  'https://g.tenor.com/v1/random?q=tennis&key=LIVDSRZULELA&limit=1&media_filter=minimal'

type RewardGif = {
  src: string
  alt: string
}

type TenorRandomResponse = {
  results?: Array<{
    content_description?: string
    media?: Array<{
      tinygif?: {
        url?: string
      }
      gif?: {
        url?: string
      }
    }>
    url?: string
  }>
}

const randomInteger = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min

const createNextRewardClickTarget = () =>
  randomInteger(REWARD_CLICK_MIN, REWARD_CLICK_MAX)

const createNextBonusPointClickTarget = () =>
  randomInteger(BONUS_POINT_CLICK_MIN, BONUS_POINT_CLICK_MAX)

const randomArrayItem = <TItem,>(items: TItem[]): TItem =>
  items[randomInteger(0, items.length - 1)]

const fetchRandomRewardGif = async (): Promise<RewardGif | null> => {
  try {
    const response = await fetch(
      `${RANDOM_REWARD_GIF_URL}&cacheBust=${Date.now()}`,
    )

    if (!response.ok) {
      return null
    }

    const payload = (await response.json()) as TenorRandomResponse
    const result = payload.results?.[0]
    const media = result?.media?.[0]
    const src = media?.tinygif?.url ?? media?.gif?.url ?? result?.url

    return src
      ? {
          src,
          alt: result?.content_description ?? 'Random tennis reward GIF',
        }
      : null
  } catch {
    return null
  }
}

const pickBonusPointAward = (
  games: TrackedGame[],
  sourceGameId: number,
): PointAward | null => {
  const otherGames = games.filter((game) => game.id !== sourceGameId)

  if (otherGames.length === 0) {
    return null
  }

  return {
    gameId: randomArrayItem(otherGames).id,
    playerName: randomArrayItem([...PLAYERS]),
  }
}

function App() {
  const [games, setGames] = useState<TrackedGame[]>(() => [
    createTrackedGame(1),
  ])
  const [isCreateGameOpen, setIsCreateGameOpen] = useState(false)
  const [newPlayerNames, setNewPlayerNames] = useState({
    player1: '',
    player2: '',
  })
  const [rewardGif, setRewardGif] = useState<RewardGif | null>(null)
  const nextGameId = useRef(2)
  const buttonClickCount = useRef(0)
  const nextRewardClickTarget = useRef(createNextRewardClickTarget())
  const pointClickCount = useRef(0)
  const nextBonusPointClickTarget = useRef(createNextBonusPointClickTarget())

  useButtonClickLogger({
    storageKey: BUTTON_CLICK_LOG_STORAGE_KEY,
    getGameState: () => ({
      games: games.map(({ id, game, playerNames }) => ({
        id,
        score: formatScore(game, playerNames),
        points: {
          player1: game.points_for('player1'),
          player2: game.points_for('player2'),
        },
        playerNames,
      })),
    }),
  })

  const showRandomRewardGif = async () => {
    const nextRewardGif = await fetchRandomRewardGif()

    if (nextRewardGif) {
      setRewardGif(nextRewardGif)
    }
  }

  const trackRewardClick = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) {
      return
    }

    const button = event.target.closest('button')

    if (!button || button.dataset.rewardIgnore) {
      return
    }

    buttonClickCount.current += 1

    if (buttonClickCount.current < nextRewardClickTarget.current) {
      return
    }

    buttonClickCount.current = 0
    nextRewardClickTarget.current = createNextRewardClickTarget()
    void showRandomRewardGif()
  }

  const awardPoint = (gameId: number, playerName: PlayerName) => {
    pointClickCount.current += 1

    const awards: PointAward[] = [{ gameId, playerName }]

    if (pointClickCount.current >= nextBonusPointClickTarget.current) {
      const bonusAward = pickBonusPointAward(games, gameId)

      if (bonusAward) {
        awards.push(bonusAward)
      }

      pointClickCount.current = 0
      nextBonusPointClickTarget.current = createNextBonusPointClickTarget()
    }

    setGames((currentGames) => applyPointAwards(currentGames, awards))
  }

  const resetGame = (gameId: number) => {
    setGames((currentGames) => resetTrackedGame(currentGames, gameId))
  }

  const addGame = () => {
    const player1Name = newPlayerNames.player1.trim() || 'player1'
    const player2Name = newPlayerNames.player2.trim() || 'player2'

    setGames((currentGames) => [
      ...currentGames,
      createTrackedGame(nextGameId.current, player1Name, player2Name),
    ])
    nextGameId.current += 1
    setNewPlayerNames({ player1: '', player2: '' })
    setIsCreateGameOpen(false)
  }

  return (
    <main className="app-shell" onClickCapture={trackRewardClick}>
      <section className="scoreboard" aria-labelledby="scoreboard-title">
        <div className="scoreboard__header">
          <div>
            <p className="scoreboard__eyebrow">Tennis scoring</p>
            <h1 id="scoreboard-title">AI Tenis Tracker</h1>
          </div>
          <button
            className="scoreboard__add"
            type="button"
            aria-label="Create game"
            onClick={() => setIsCreateGameOpen((isOpen) => !isOpen)}
          >
            +
          </button>
        </div>

        {isCreateGameOpen ? (
          <form
            className="create-game"
            onSubmit={(event) => {
              event.preventDefault()
              addGame()
            }}
          >
            <label>
              <span>Player 1</span>
              <input
                value={newPlayerNames.player1}
                onChange={(event) =>
                  setNewPlayerNames((currentNames) => ({
                    ...currentNames,
                    player1: event.target.value,
                  }))
                }
                placeholder="Player 1 name"
              />
            </label>
            <label>
              <span>Player 2</span>
              <input
                value={newPlayerNames.player2}
                onChange={(event) =>
                  setNewPlayerNames((currentNames) => ({
                    ...currentNames,
                    player2: event.target.value,
                  }))
                }
                placeholder="Player 2 name"
              />
            </label>
            <button type="submit">Create game</button>
          </form>
        ) : null}

        <div className="games" aria-label="Games">
          {games.map((trackedGame) => (
            <article className="game" key={trackedGame.id}>
              <div className="game__header">
                <h2>Game {trackedGame.id}</h2>
                <button
                  className="game__reset"
                  type="button"
                  onClick={() => resetGame(trackedGame.id)}
                >
                  Reset
                </button>
              </div>

              <div className="scoreboard__score" aria-live="polite">
                {formatScore(trackedGame.game, trackedGame.playerNames)}
              </div>

              <div className="players" aria-label={`Game ${trackedGame.id} players`}>
                {PLAYERS.map((playerName) => (
                  <article className="player" key={playerName}>
                    <span className="player__name">
                      {trackedGame.playerNames[playerName]}
                    </span>
                    <span className="player__points">
                      {trackedGame.game.points_for(playerName)} points
                    </span>
                    <button
                      type="button"
                      onClick={() => awardPoint(trackedGame.id, playerName)}
                    >
                      Point
                    </button>
                  </article>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {rewardGif ? (
        <div className="reward" role="dialog" aria-modal="true">
          <div className="reward__panel">
            <button
              className="reward__close"
              type="button"
              aria-label="Close reward"
              data-reward-ignore="true"
              onClick={() => setRewardGif(null)}
            >
              x
            </button>
            <img className="reward__gif" src={rewardGif.src} alt={rewardGif.alt} />
            <p className="reward__label">Surprise GIF!</p>
          </div>
        </div>
      ) : null}
    </main>
  )
}

export default App
