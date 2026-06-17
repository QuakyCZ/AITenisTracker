import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { TennisGame, type PlayerName } from '../src/TennisGame.ts'

type FixtureCase = {
  name: string
  category: string
  points: PlayerName[]
  expected: string
}

type FixtureFile = {
  schemaVersion: number
  cases: FixtureCase[]
}

const fixtureUrl = new URL('./fixtures/tennis-scoring-cases.json', import.meta.url)
const fixtures = JSON.parse(readFileSync(fixtureUrl, 'utf8')) as FixtureFile

const validPlayers = new Set<string>(['player1', 'player2'])

const scoreFor = (points: PlayerName[]): string => {
  const game = new TennisGame()

  for (const playerName of points) {
    game.won_point(playerName)
  }

  return game.get_score()
}

describe('TennisGame fixture suite', () => {
  it('has a valid inspector-owned fixture file', () => {
    assert.equal(fixtures.schemaVersion, 1)
    assert.ok(fixtures.cases.length > 0)

    const names = new Set<string>()

    for (const fixture of fixtures.cases) {
      assert.equal(typeof fixture.name, 'string')
      assert.notEqual(fixture.name.trim(), '')
      assert.equal(names.has(fixture.name), false, `Duplicate fixture name: ${fixture.name}`)
      names.add(fixture.name)

      assert.equal(typeof fixture.category, 'string')
      assert.notEqual(fixture.category.trim(), '')
      assert.equal(typeof fixture.expected, 'string')
      assert.notEqual(fixture.expected.trim(), '')
      assert.ok(Array.isArray(fixture.points), `${fixture.name}: points must be an array`)

      for (const point of fixture.points) {
        assert.ok(
          validPlayers.has(point),
          `${fixture.name}: invalid point winner ${JSON.stringify(point)}`,
        )
      }
    }
  })

  for (const fixture of fixtures.cases) {
    it(`${fixture.category}: ${fixture.name}`, () => {
      assert.equal(scoreFor(fixture.points), fixture.expected)
    })
  }
})
