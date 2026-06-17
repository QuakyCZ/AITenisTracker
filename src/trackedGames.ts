import { TennisGame, type PlayerName } from './TennisGame.ts'

export const PLAYERS = ['player1', 'player2'] as const

export type TrackedGame = {
  id: number
  game: TennisGame
  playerNames: Record<PlayerName, string>
}

export type PointAward = {
  gameId: number
  playerName: PlayerName
}

export const createTrackedGame = (
  id: number,
  player1Name = 'player1',
  player2Name = 'player2',
): TrackedGame => ({
  id,
  game: new TennisGame(),
  playerNames: {
    player1: player1Name,
    player2: player2Name,
  },
})

export const applyPointAwards = (
  games: TrackedGame[],
  awards: PointAward[],
): TrackedGame[] =>
  games.map((trackedGame) => {
    const gameAwards = awards.filter((award) => award.gameId === trackedGame.id)

    if (gameAwards.length === 0) {
      return trackedGame
    }

    const nextGame = trackedGame.game.clone()

    for (const award of gameAwards) {
      nextGame.won_point(award.playerName)
    }

    return {
      ...trackedGame,
      game: nextGame,
    }
  })

export const resetTrackedGame = (
  games: TrackedGame[],
  gameId: number,
): TrackedGame[] =>
  games.map((trackedGame) =>
    trackedGame.id === gameId
      ? {
          ...trackedGame,
          game: new TennisGame(),
        }
      : trackedGame,
  )

export const formatScore = (
  game: TennisGame,
  playerNames: Record<PlayerName, string>,
) =>
  game
    .get_score()
    .replaceAll('player1', playerNames.player1)
    .replaceAll('player2', playerNames.player2)
