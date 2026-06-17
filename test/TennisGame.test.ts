import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { TennisGame, type PlayerName } from '../src/TennisGame.ts'

const playPoints = (points: PlayerName[]) => {
  const game = new TennisGame()

  for (const playerName of points) {
    game.won_point(playerName)
  }

  return game
}

describe('TennisGame', () => {
  it('starts at Love-All', () => {
    const game = new TennisGame()

    assert.equal(game.get_score(), 'Love-All')
  })

  it('returns all tied scores below deuce', () => {
    assert.equal(playPoints(['player1', 'player2']).get_score(), '15-All')
    assert.equal(
      playPoints(['player1', 'player1', 'player2', 'player2']).get_score(),
      '30-All',
    )
  })

  it('returns normal score combinations', () => {
    const cases: Array<[PlayerName[], string]> = [
      [['player1'], '15-Love'],
      [['player2'], 'Love-15'],
      [['player1', 'player1'], '30-Love'],
      [['player2', 'player2'], 'Love-30'],
      [['player1', 'player1', 'player1'], '40-Love'],
      [['player2', 'player2', 'player2'], 'Love-40'],
      [['player1', 'player2', 'player1'], '30-15'],
      [['player2', 'player1', 'player2'], '15-30'],
      [['player1', 'player1', 'player2', 'player1', 'player2'], '40-30'],
      [['player2', 'player2', 'player1', 'player2', 'player1'], '30-40'],
    ]

    for (const [points, expectedScore] of cases) {
      assert.equal(playPoints(points).get_score(), expectedScore)
    }
  })

  it('returns Deuce when both players have at least three points and are tied', () => {
    assert.equal(
      playPoints([
        'player1',
        'player1',
        'player1',
        'player2',
        'player2',
        'player2',
      ]).get_score(),
      'Deuce',
    )
  })

  it('returns advantage for each player', () => {
    assert.equal(
      playPoints([
        'player1',
        'player1',
        'player1',
        'player2',
        'player2',
        'player2',
        'player1',
      ]).get_score(),
      'Advantage player1',
    )
    assert.equal(
      playPoints([
        'player1',
        'player1',
        'player1',
        'player2',
        'player2',
        'player2',
        'player2',
      ]).get_score(),
      'Advantage player2',
    )
  })

  it('returns win for each player', () => {
    assert.equal(
      playPoints(['player1', 'player1', 'player1', 'player1']).get_score(),
      'Win for player1',
    )
    assert.equal(
      playPoints(['player2', 'player2', 'player2', 'player2']).get_score(),
      'Win for player2',
    )
  })

  it('returns from advantage back to deuce', () => {
    assert.equal(
      playPoints([
        'player1',
        'player1',
        'player1',
        'player2',
        'player2',
        'player2',
        'player1',
        'player2',
      ]).get_score(),
      'Deuce',
    )
  })

  it('throws for invalid player names', () => {
    const game = new TennisGame()

    assert.throws(
      () => game.won_point('nobody' as PlayerName),
      /Unknown player: nobody/,
    )
  })
})
