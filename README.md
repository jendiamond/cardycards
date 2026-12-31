# cardycards

A VueJS based Greeting Card sending app. It is live at https://cardycards.web.app

The Christmas List and Birthday List, rebuilt in Vue components. It replaces the one-file version in `../cardy-cards`, and looks and works the same.

## Running it

Needs Node 22.12 or newer, and pnpm. In a new terminal, run `nvm use` in this folder first. If `node_modules` is missing, run `pnpm install`.

| Command | What it does |
| --- | --- |
| `pnpm demo` | Opens it with **made-up people**. Nothing is saved. The safe one to play with. |
| `pnpm dev` | Opens it with **your real list** once you log in. Changes are saved for real. |
| `pnpm test` | Checks the rules (names, links, send dates, weeks). |
| `pnpm build` | Makes the finished site in `dist/`. |

Both `demo` and `dev` open at http://localhost:5188.

## Making a change

Each update gets its own branch and pull request, so the code can be read before it becomes part of `main`.

1. Start from the latest `main`: `git switch main`, then `git pull`.
2. Make a branch named after the change: `git switch -c add-age-field`.
3. Make the change, run `pnpm test`, commit, and push the branch.
4. Open a pull request on GitHub. **Files changed** shows every line: red was removed, green was added.
5. Merge it. The live site changes only when it is deployed.

## Putting it online

`pnpm build`, then `firebase deploy --only hosting`. This replaces the page at https://cardycards.web.app only. The names and checks are kept in Firebase's database, which a deploy doesn't touch.

The older one-file version is in `../cardy-cards`. Deploying from that folder would put the old page back.

## Where things are

- `src/App.vue` – the page: header, login, and whichever list is showing
- `src/components/shared/` – pieces both lists use: `CheckCircle`, `GroupBar`, `GroupPicker`, `GroupChecks`, `NoteField`, `NoteText`, `SimpleCard`
- `src/components/christmas/` – `ChristmasList` and its add form, rows, edit form and Received Cards
- `src/components/birthday/` – `BirthdayList` and its add form, month buttons, `BirthdayCards` (January Birthdays), `NameList` (everyone by last name), `CardsToSend`, rows and edit form
- `src/store/` – what the page knows, and what can be done: `cards` (saving, login), `view` (what's on screen), `christmas`, `birthdays`, `groups`, `toast`
- `src/lib/` – the rules, with no Vue in them, so they are easy to test
- `src/backend/` – `firebase.js` (the real list) and `demo.js` (made-up people)
- `src/styles.css` – all the colors and layout
