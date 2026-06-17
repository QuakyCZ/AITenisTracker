import { useState } from 'react'
import './App.css'
import { TennisGame, type PlayerName } from './TennisGame.ts'

function App() {
  const [game, setGame] = useState(() => new TennisGame())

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
            <span className="player__name">player1</span>
            <span className="player__points">
              {game.points_for('player1')} points
            </span>
            <button type="button" onClick={() => awardPoint('player1')}>
              Point for player1
            </button>
          </article>

          <article className="player">
            <span className="player__name">player2</span>
            <span className="player__points">
              {game.points_for('player2')} points
            </span>
            <button type="button" onClick={() => awardPoint('player2')}>
              Point for player2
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
