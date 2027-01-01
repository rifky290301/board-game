# Rules for AI agents

This repository holds several games in one app, and different agents may work on different games at the same time. These rules keep them from writing to the same files. How to run the code and how it is organised is in [README.md](README.md).

## Before you start

1. **One agent works on one game.** If the request does not make clear which game it is about, ask the user first.
2. **One game has one working folder and one branch**, named `game/<game>`. Check with `git worktree list` and `git branch --show-current`. If another agent is already using this folder, ask the user to set up a separate one (see the last section).

| `<game>`     | Name               |
| ------------ | ------------------ |
| `train`      | Keliling Nusantara |
| `restaurant` | Juragan Resto      |
| `island`     | Juragan Pulau      |
| `batik`      | Batik Nusantara    |
| `jengges`    | Jengges            |

## Files that belong to one game

The agent of that game can change these freely. **Agents of other games must not touch them.**

- `packages/game/src/<game>/`
- `packages/game/test/<game>/`
- `packages/game/scripts/simulate-<game>.ts`
- `apps/web/src/games/<game>/`
- `apps/server/test/<game>.test.ts`

Never import from the folder of another game. If you need the same thing, copy it into your own folder and suggest to the user that it moves to the shared code.

## Shared files

Every file that is not listed above is used by all games. Avoid changing them:

- Colours, sizes and pictures of one game go into the folder of that game, not into `globals.css` or `components`.
- Texts of one game go into `apps/web/src/games/<game>/i18n`, not into `lib/i18n`.
- Do not add an `if` for one game to `apps/server`, `packages/game/src/core` or `apps/web/src/components`.

If a shared file really has to change:

- **Adding something small**, such as a sound in `lib/sound/synth.ts` or a colour in `globals.css`, is fine. Mention it in your final report.
- **Changing, renaming or removing something that exists** affects the other games, so ask the user first. This includes the message format, the room rules and package versions.
- Keep it in a commit of its own, without files that belong to a game, so that it can be merged into `main` first.
- Do not tidy up or reformat unrelated parts.

## Adding a game

Registering a game changes the same lines for every game, so **do it for one game at a time**: register the new game with as little in it as possible, merge that into `main`, and only then develop it on its own branch. Registering touches:

- `packages/game/src/games.ts` and `packages/game/package.json`
- `apps/web/src/games/index.tsx`, `setup.tsx` and `covers.tsx`
- `apps/web/src/lib/i18n/id.ts` and `en.ts`
- `package.json` (the `simulate:<game>` command), `README.md`, and the table in this file

The steps are in the README, under "Untuk menambah game".

## Git

- Stage files one by one, or by the folders of your game. Do not use `git add -A`, `git add .` or `git commit -a`.
- Never discard or set aside changes that you did not make (`git stash`, `git reset --hard`, `git checkout .`, `git clean`).
- Commit, push and merge only when the user asks for it.
- Do not resolve a conflict in `bun.lock` by hand. Merge the `package.json` files, then run `bun install`.

## Before you finish

1. List what you changed outside your game, with `<game>` filled in. The list should be empty, or hold only the shared files that you meant to change:

   ```sh
   { git diff --name-only main...; git status --porcelain -uall | cut -c4-; } | sort -u | grep -vE '/<game>/|simulate-<game>\.ts|/<game>\.test\.ts'
   ```

2. Run `bun run test`, `bun run typecheck` and `bun run lint`. The tests of the other games must pass too. If one fails because of your change to a shared file, fix it there and not in the folder of the other game.

## Servers

- Stop only the servers that you started. Ports 3000 and 3001 are usually in use by the user.
- **Deploy only from `main`**, after every branch has been merged. `make push-all` replaces the same images for all games, so deploying from the branch of one game takes the work on the others off the site.

## Setting up another working folder

Once for each game, from the main folder:

```sh
git worktree add ../board-game-<game> -b game/<game> main
cd ../board-game-<game>
bun install
```

Open the agent for that game in the new folder. To run the app there while it also runs in the main folder, use other ports, in two terminals:

```sh
PORT=3011 bun run --filter @kj/server dev
PORT=3010 NEXT_PUBLIC_WS_URL=ws://localhost:3011/ws bun run --filter @kj/web dev
```

Then open http://localhost:3010. A third folder uses 3020 and 3021, and so on.

Get the latest `main` before you start and before your branch is merged: `git merge main`. When the branch has been merged and the folder is no longer needed: `git worktree remove ../board-game-<game>`.
