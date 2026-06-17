import { useState } from 'react'
import './App.css'
import { TennisGame, type PlayerName } from './TennisGame.ts'

function PlayerBanner({ playerName }: { playerName: string }) {
  return (
    <div
      dangerouslySetInnerHTML={{
        __html: `<strong>Welcome, ${playerName}!</strong>`
      }}
    />
  )
}

function App() {
  const [game, setGame] = useState(() => new TennisGame())
  const [player1Name, setPlayer1Name] = useState('player1')
  const [player2Name, setPlayer2Name] = useState('player2')

  const awardPoint = (playerName: PlayerName) => {
    setGame((currentGame) => {
      const nextGame = currentGame.clone()
      nextGame.won_point(playerName)
      return nextGame
    })
  }

  const resetGame = () => {
    setGame(new TennisGame())
  }

  return (
    <main className="app-shell">
      <section className="scoreboard" aria-labelledby="scoreboard-title">
        <div className="scoreboard__header">
          <p className="scoreboard__eyebrow">Tennis scoring</p>
          <h1 id="scoreboard-title">AI Tenis Tracker</h1>
        </div>

        <div className="scoreboard__score" aria-live="polite">
          {game.get_score()}
        </div>

        <div className="players" aria-label="Players">
          <article className="player">
            <label>
              <span className="player__name">{player1Name}</span>
              <input
                aria-label="Player 1 name"
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
              />
            </label>
            <PlayerBanner playerName={player1Name} />
            <span className="player__points">
              {game.points_for('player1')} points
            </span>
            <button type="button" onClick={() => awardPoint('player1')}>
              Point for {player1Name}
            </button>
          </article>

          <article className="player">
            <label>
              <span className="player__name">{player2Name}</span>
              <input
                aria-label="Player 2 name"
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
              />
            </label>
            <PlayerBanner playerName={player2Name} />
            <span className="player__points">
              {game.points_for('player2')} points
            </span>
            <button type="button" onClick={() => awardPoint('player2')}>
              Point for {player2Name}
            </button>
          </article>
        </div>

        <button
          className="scoreboard__reset"
          type="button"
          onClick={resetGame}
        >
          Reset game
        </button>
      </section>
    </main>
  )
}

export default App
