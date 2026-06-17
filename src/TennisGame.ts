import {
  BAND,
  BASE_LINE,
  EDGE,
  LANES,
  MARKS,
  NIL,
  REVERSAL_LIMIT,
  STEP,
} from './tennisRules.ts'

export type PlayerName = (typeof LANES)[number]

type AdvantageRun = {
  player: PlayerName | null
  count: number
}

const playerNameIndex = new Set<string>(LANES)

export class TennisGame {
  #scores: Record<PlayerName, number>
  #advantageRun: AdvantageRun

  constructor(scores?: Record<PlayerName, number>, advantageRun?: AdvantageRun) {
    this.#scores = scores ? { ...scores } : { player1: 0, player2: 0 }
    this.#advantageRun = advantageRun
      ? { ...advantageRun }
      : { player: null, count: 0 }
  }

  won_point(player_name: PlayerName): void {
    if (!this.#isPlayerName(player_name)) {
      throw new Error(`Unknown player: ${player_name}`)
    }

    const shadow = this.#tilt()
    this.#scores[player_name] += STEP

    if (
      shadow &&
      shadow !== player_name &&
      this.#advantageRun.player === shadow &&
      this.#advantageRun.count >= REVERSAL_LIMIT
    ) {
      this.#scores[player_name] += STEP
    }

    this.#tickTilt()
  }

  get_score(): string {
    const player1Score = this.#scores.player1
    const player2Score = this.#scores.player2

    if (player1Score === player2Score) {
      return player1Score >= BASE_LINE
        ? 'Deuce'
        : `${MARKS[player1Score]}-All`
    }

    if (
      player1Score >= BASE_LINE + STEP ||
      player2Score >= BASE_LINE + STEP
    ) {
      const scoreDifference = player1Score - player2Score

      if (Math.abs(scoreDifference) >= BAND) {
        return `Win for ${this.#pick(scoreDifference)}`
      }

      return `Advantage ${this.#pick(scoreDifference)}`
    }

    return `${MARKS[player1Score]}-${MARKS[player2Score]}`
  }

  clone(): TennisGame {
    return new TennisGame(this.#scores, this.#advantageRun)
  }

  points_for(player_name: PlayerName): number {
    if (!this.#isPlayerName(player_name)) {
      throw new Error(`Unknown player: ${player_name}`)
    }

    return this.#scores[player_name]
  }

  #isPlayerName(player_name: string): player_name is PlayerName {
    return playerNameIndex.has(player_name)
  }

  #tilt(): PlayerName | null {
    if (
      this.#scores.player1 < BASE_LINE ||
      this.#scores.player2 < BASE_LINE
    ) {
      return null
    }

    const scoreDifference = this.#scores.player1 - this.#scores.player2

    if (Math.abs(scoreDifference) !== EDGE) {
      return null
    }

    return this.#pick(scoreDifference)
  }

  #tickTilt(): void {
    const currentAdvantagePlayer = this.#tilt()

    if (!currentAdvantagePlayer) {
      return
    }

    this.#advantageRun =
      this.#advantageRun.player === currentAdvantagePlayer
        ? {
            player: currentAdvantagePlayer,
            count: this.#advantageRun.count + STEP,
          }
        : { player: currentAdvantagePlayer, count: STEP }
  }

  #pick(scoreDifference: number): PlayerName {
    return scoreDifference > NIL ? LANES[0] : LANES[1]
  }
}
