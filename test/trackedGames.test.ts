import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  applyPointAwards,
  createTrackedGame,
  formatScore,
  resetTrackedGame,
} from '../src/trackedGames.ts'

describe('tracked games', () => {
  it('awards a point only to the selected game', () => {
    const games = [
      createTrackedGame(1, 'Ada', 'Grace'),
      createTrackedGame(2, 'Serena', 'Venus'),
    ]

    const nextGames = applyPointAwards(games, [
      { gameId: 1, playerName: 'player1' },
    ])

    assert.equal(formatScore(nextGames[0].game, nextGames[0].playerNames), '15-Love')
    assert.equal(formatScore(nextGames[1].game, nextGames[1].playerNames), 'Love-All')
    assert.notEqual(nextGames[0].game, games[0].game)
    assert.equal(nextGames[1].game, games[1].game)
  })

  it('keeps scores independent when both games are updated separately', () => {
    const games = [
      createTrackedGame(1, 'Ada', 'Grace'),
      createTrackedGame(2, 'Serena', 'Venus'),
    ]

    const firstUpdate = applyPointAwards(games, [
      { gameId: 1, playerName: 'player1' },
      { gameId: 1, playerName: 'player1' },
    ])
    const secondUpdate = applyPointAwards(firstUpdate, [
      { gameId: 2, playerName: 'player2' },
    ])

    assert.equal(
      formatScore(secondUpdate[0].game, secondUpdate[0].playerNames),
      '30-Love',
    )
    assert.equal(
      formatScore(secondUpdate[1].game, secondUpdate[1].playerNames),
      'Love-15',
    )
  })

  it('resets only the requested game', () => {
    const games = applyPointAwards(
      [
        createTrackedGame(1, 'Ada', 'Grace'),
        createTrackedGame(2, 'Serena', 'Venus'),
      ],
      [
        { gameId: 1, playerName: 'player1' },
        { gameId: 2, playerName: 'player2' },
      ],
    )

    const nextGames = resetTrackedGame(games, 1)

    assert.equal(formatScore(nextGames[0].game, nextGames[0].playerNames), 'Love-All')
    assert.equal(formatScore(nextGames[1].game, nextGames[1].playerNames), 'Love-15')
    assert.notEqual(nextGames[0].game, games[0].game)
    assert.equal(nextGames[1].game, games[1].game)
  })

  it('formats each game with its own player names', () => {
    const games = applyPointAwards(
      [
        createTrackedGame(1, 'Ada', 'Grace'),
        createTrackedGame(2, 'Serena', 'Venus'),
      ],
      [
        { gameId: 1, playerName: 'player1' },
        { gameId: 1, playerName: 'player1' },
        { gameId: 1, playerName: 'player1' },
        { gameId: 1, playerName: 'player2' },
        { gameId: 1, playerName: 'player2' },
        { gameId: 1, playerName: 'player2' },
        { gameId: 1, playerName: 'player1' },
        { gameId: 2, playerName: 'player2' },
        { gameId: 2, playerName: 'player2' },
        { gameId: 2, playerName: 'player2' },
        { gameId: 2, playerName: 'player2' },
      ],
    )

    assert.equal(
      formatScore(games[0].game, games[0].playerNames),
      'Advantage Ada',
    )
    assert.equal(
      formatScore(games[1].game, games[1].playerNames),
      'Win for Venus',
    )
  })
})
