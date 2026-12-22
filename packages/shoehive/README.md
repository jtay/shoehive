# Shoehive

**Build multiplayer card, casino, board and party games. You write the rules; Shoehive handles
seats, sync, secrets, reconnects and persistence.**

[Documentation](https://shoehive.jtay.co.uk) ·
[Quick start](https://shoehive.jtay.co.uk/start/quick-start/) ·
[Tutorials](https://shoehive.jtay.co.uk/tutorials/tic-tac-toe/) ·
[GitHub](https://github.com/jtay/shoehive)

## Start a game

```sh
npm create shoehive@latest my-game
cd my-game
npm run dev
```

That gives you a playable tic-tac-toe: a game server, a React app, tests and devtools. To add
Shoehive to an existing project instead, `npm install shoehive zod`.

## Write the rules

```ts
import { defineGame, reject } from 'shoehive';
import { z } from 'zod';

export const ticTacToe = defineGame({
  id: 'tic-tac-toe',
  name: 'Tic Tac Toe',
  seats: { min: 2, max: 2 },
  setup: () => ({ board: Array<'X' | 'O' | null>(9).fill(null) }),
  turns: { order: 'round-robin' },
  actions: {
    place: {
      input: z.object({ cell: z.number().int().min(0).max(8) }),
      run({ state, seat, input, ctx }) {
        if (ctx.turn.seat !== seat) reject('NOT_YOUR_TURN');
        if (state.board[input.cell]) reject('CELL_TAKEN');
        state.board[input.cell] = seat === 0 ? 'X' : 'O';
        ctx.turn.next();
      },
    },
  },
});
```

Serve it, and play it from React:

```ts
import { createServer } from 'shoehive/server';

await createServer({ games: [ticTacToe] }).listen({ port: 3000 });
```

```tsx
import { useTable } from 'shoehive/react';

function Board({ tableId }: { tableId: string }) {
  const { view, act } = useTable<typeof ticTacToe>(tableId);
  if (!view) return <p>Joining...</p>;
  return (
    <div className="board">
      {view.board.map((mark, cell) => (
        <button key={cell} onClick={() => act('place', { cell })}>
          {mark ?? ''}
        </button>
      ))}
    </div>
  );
}
```

## What you get

- **Typed end to end.** Action inputs and views are inferred from your game, all the way to
  `useTable()` in React.
- **Hidden information built in.** Clients only receive what your `view()` lets each seat see.
- **Turns, rounds and phases.** Turn-based games and simultaneous rounds (quizzes, buzzers),
  with turn clocks and timers.
- **Reconnects and restarts.** Guest sessions with resume tokens; tables survive a server
  restart with the SQLite, Postgres or Redis store.
- **Money done safely.** `ctx.wallet` reserves, commits and releases funds atomically with
  each action.
- **Deterministic.** Seeded randomness and a recorded action log power tests, replays and
  devtools time travel.
- **Test without sockets.** `createTestTable(game)` runs your rules with a fake clock.

## Entry points

| Import                    | What                                                          |
| ------------------------- | ------------------------------------------------------------- |
| `shoehive`                | `defineGame`, `reject`, the engine and its types              |
| `shoehive/server`         | `createServer`: WebSockets, sessions, lobby, limits, wallets  |
| `shoehive/client`         | A typed client for browsers and Node, with reconnects         |
| `shoehive/react`          | `ShoehiveProvider`, `useTable`, `useLobby` and more           |
| `shoehive/cards`          | Decks, shoes, hidden cards, blackjack totals, poker hands     |
| `shoehive/testing`        | `createTestTable`, a fake clock, conformance suites, fixtures |
| `shoehive/devtools`       | The inspector served in development                           |
| `shoehive/store/sqlite`   | SQLite store (`better-sqlite3`)                               |
| `shoehive/store/postgres` | Postgres store (`pg`)                                         |
| `shoehive/store/redis`    | Redis store (`ioredis`)                                       |

React and the database drivers are optional peer dependencies: install only what you use.
Requires Node.js 22 or later.

## License

[MIT](https://github.com/jtay/shoehive/blob/main/LICENSE)
