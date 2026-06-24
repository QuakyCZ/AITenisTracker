import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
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

const defaultFixturePath = fileURLToPath(
  new URL('../test/fixtures/tennis-scoring-cases.json', import.meta.url),
)
const fixturePath = process.argv[2] ? resolve(process.argv[2]) : defaultFixturePath
const fixtures = JSON.parse(readFileSync(fixturePath, 'utf8')) as FixtureFile

const scoreFor = (points: PlayerName[]): string => {
  const game = new TennisGame()

  for (const playerName of points) {
    game.won_point(playerName)
  }

  return game.get_score()
}

let passed = 0
let failed = 0

console.log(`Tennis fixture runner`)
console.log(`Fixture file: ${fixturePath}`)
console.log(`Cases: ${fixtures.cases.length}`)
console.log('')

for (const fixture of fixtures.cases) {
  const actual = scoreFor(fixture.points)

  if (actual === fixture.expected) {
    passed++
    console.log(`PASS [${fixture.category}] ${fixture.name}`)
    continue
  }

  failed++
  console.log(`FAIL [${fixture.category}] ${fixture.name}`)
  console.log(`  expected: ${fixture.expected}`)
  console.log(`  actual:   ${actual}`)
  console.log(`  points:   ${fixture.points.join(', ') || '(none)'}`)
}

console.log('')
console.log(`Result: ${passed} passed, ${failed} failed`)

if (failed > 0) {
  process.exitCode = 1
}
