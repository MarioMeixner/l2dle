# L2dle

A puzzle game. Guess the second transfer class from Lineage 2 Interlude (31 classes, no Kamael), or an item (183 weapons, armor parts and jewels, from No grade to S grade). In the "Hudba" mode, listen to the music and guess the town (17 towns).

## Commands

| Command | Result |
|---|---|
| `npm install` | Installs the dependencies |
| `npm run dev` | Starts the game at http://localhost:5173 |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and writes the static site to `dist/` |

There is no backend. The game saves its state in `localStorage`.

The login page asks only for a username (ID). There is no password. Each username has its own progress and stats in the browser. Upper and lower case letters are the same username. The first username gets the progress from the version without usernames. The page uses the picture `public/images/login-screen.jpeg`.

After the login, the player selects the game mode in a window that looks like the Lineage 2 server list. The ping is a random number. The "Quality" button and the help links have no function. "Cancel" opens the login page.

## Images to supply

The game shows an SVG placeholder for each missing file. Add a file with the correct name, then reload the page. No code change is necessary.

### Title logo (1 file)

File: `public/images/logo-l2.png`. It replaces "L2" in the title. Use a transparent background. Without the file, the title shows the text "L2".

### Background (1 file, optional)

File: `public/images/giran.webp`. Use a landscape screenshot of Giran, for example 1920 × 1080 px. The game window covers the center, so the left and right sides are the most visible. Without the file, the page shows the drawing `src/assets/giran.svg`.

### Characters (9 files)

Folder: `public/images/characters/`. A portrait format is best, for example 900 × 1200 px. The game does not crop the image.

- `human-fighter.webp`
- `human-mystic.webp`
- `elf-fighter.webp`
- `elf-mystic.webp`
- `dark-elf-fighter.webp`
- `dark-elf-mystic.webp`
- `orc-fighter.webp`
- `orc-mystic.webp`
- `dwarf-fighter.webp`

### Class logos (31 files)

Folder: `public/images/classes/`. Use a square image with a transparent background, for example 256 × 256 px.

- `gladiator.webp`
- `warlord.webp`
- `paladin.webp`
- `dark-avenger.webp`
- `treasure-hunter.webp`
- `hawkeye.webp`
- `sorcerer.webp`
- `necromancer.webp`
- `warlock.webp`
- `bishop.webp`
- `prophet.webp`
- `temple-knight.webp`
- `swordsinger.webp`
- `plainswalker.webp`
- `silver-ranger.webp`
- `spellsinger.webp`
- `elemental-summoner.webp`
- `elven-elder.webp`
- `shillien-knight.webp`
- `bladedancer.webp`
- `abyss-walker.webp`
- `phantom-ranger.webp`
- `spellhowler.webp`
- `phantom-summoner.webp`
- `shillien-elder.webp`
- `destroyer.webp`
- `tyrant.webp`
- `overlord.webp`
- `warcryer.webp`
- `bounty-hunter.webp`
- `warsmith.webp`

### Item icons (164 files, included)

Folder: `public/images/items/`. The icons are 32 × 32 px PNG files from L2Hub. Some items share an icon.

## Music to supply (16 files)

Folder: `src/assets/music/`. Use `.mp3`, `.ogg` or `.m4a` files. MP3 operates in all browsers. The project does not contain the music.

The quiz plays only the tracks that have a file, so you can start with some of the files. After you add a file, build the site again.

- `talking-island.mp3`
- `elven-village.mp3`
- `dark-elven-village.mp3`
- `orc-village.mp3`
- `dwarven-village.mp3`
- `gludin.mp3`
- `gludio.mp3`
- `dion.mp3`
- `floran.mp3`
- `giran.mp3`
- `oren.mp3`
- `hunters-village.mp3`
- `heine.mp3`
- `aden.mp3`
- `rune.mp3`
- `goddard-schuttgart.mp3`

Goddard and Schuttgart share one track, and the quiz accepts the two towns. If your files are different, change the `track` values in `src/data/towns.ts`.

## Logo position on the victory card

The file `src/config/victoryCard.ts` has one entry for each character image:

- `x`: center of the logo, in % of the image width. Use the center of the head.
- `y`: center of the logo, in % of the image height. Use the neck or the chest, below the head.
- `size`: width of the logo, in % of the image width.

The current values fit the placeholders. When you add the real images:

1. Run `npm run dev`.
2. Open http://localhost:5173/?preview=cards to see all 9 cards. This page is not in the production build.
3. Change the values in the config. The page updates when you save.

## Data

- The class data is in `src/data/classes.ts`. The source is the [L2Hub Interlude database](https://l2hub.info/il/classes).
- The item data is in `src/data/items.ts`. The source is the [L2Hub item database](https://l2hub.info/il/items). A comment in the file lists the items that are not in the game.
- Some items have the same attributes, for example Square Shield and Plate Shield. Each of them wins.
- Lines with `TODO: verify` have a weapon value that the source does not confirm.
- A test makes sure that no two classes have the same attribute combination.
- Each mode permits one win in each hour. The next puzzle is available at the start of the next hour. The limit is only in the browser.
- Each class and item is random. The same answer does not occur two times in a row.

Fan-made project, not affiliated with NCSoft.
