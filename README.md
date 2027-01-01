# L2dle

A puzzle game. Guess the second transfer class from Lineage 2 Interlude (31 classes, no Kamael), or an item (183 weapons, armor parts and jewels, from No grade to S grade). In the "Hudba" mode, listen to the music and guess the town (15 towns). In the "Skilly" mode, you see an active skill and guess its class (214 skills). This mode has no hints.

## Commands

| Command | Result |
|---|---|
| `npm install` | Installs the dependencies |
| `npm run dev` | Starts the game at http://localhost:5173 |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types and writes the static site to `dist/` |

The game saves its state in `localStorage`. Only the shared scoreboard uses a server (Supabase).

The login page asks only for a username (ID). There is no password. Each username has its own progress and stats in the browser. Upper and lower case letters are the same username. The first username gets the progress from the version without usernames. The page uses the picture `public/images/login-screen.jpeg`.

After the login, the player selects the game mode in a window that looks like the Lineage 2 server list. The ping is a random number. The "Quality" button and the help links have no function. "Cancel" opens the login page.

The login page and the server list play the music of Dion. The browser can block the sound until the first click or key. The button in the corner stops the music, and the browser saves this setting.

To give all players a new puzzle immediately, also after a win today, add 1 to `REFRESHES` in `src/game/puzzle.ts` and publish the site.

## Daily scoreboard

Each mode except "Tréning" shows the scores of the current UTC day below the game. The player with the fewest guesses in the last win is first. If two players have the same number, more wins are better, and then the earlier result.

The table for all players uses Supabase:

1. Run `supabase/scores.sql` one time in the SQL editor of the Supabase project.
2. Copy `.env.example` to `.env.local`. Set the project URL and the publishable key.
3. Build the site again. If a different computer builds the site, set the two variables there.

If the project has the old index `wins_one_each_hour`, run `supabase/one-win-each-day.sql` one time. A new project does not need it.

If the project is from before the "Skilly" mode, run `supabase/skills-mode.sql` one time. Without it, the server refuses the wins of this mode. A new project does not need it.

Without the two variables, the table shows only the players of the same browser.

The server gets the username, the mode, the number of guesses and the time of each win. There are no passwords, so a person can send a false score or use the name of a different player.

## Enchant

Each player has an Arcana Mace. The "Enchant" button is on the server list and above the game.

- The player in first place of a mode at the end of the UTC day gets a blessed enchant weapon scroll (S grade). All earlier days also count. Each player gets 23 scrolls without a win.
- The enchant is safe up to +3. Then the chance is 75%. After a failure, the weapon falls to +0. The values are in `src/game/enchant.ts`. If the player closes the window before the bar is full, the scroll stays.
- The icon of the weapon has a blue glow from +4 and a red glow from +16.
- The prizes come from the table `wins`. Without Supabase, only the wins and the players of this browser count.
- The list "Rebríček enchantu" shows the weapons of all players who used a scroll, the highest level first. It uses the table `maces`: run `supabase/maces.sql` one time, also in a new project. Without it, the list shows an error, but the enchant operates.
- The enchant results come from the username. The browser and the table `maces` save only the number of used scrolls, so the weapon is the same in each browser. There are no passwords, so a person can use the name of a different player.

## Images to supply

The game shows an SVG placeholder for each missing file. Add a file with the correct name, then reload the page. No code change is necessary.

### Title logo (1 file)

File: `public/images/logo-l2.png`. It replaces "L2" in the title. Use a transparent background. Without the file, the title shows the text "L2".

### Background (1 file, optional)

File: `public/images/giran.webp`. Use a landscape screenshot of Giran, for example 1920 × 1080 px. The game window covers the center, so the left and right sides are the most visible. Without the file, the page shows the drawing `src/assets/giran.svg`.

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

### Enchant icons (2 files, included)

Folder: `public/images/items/`. The files are `weapon_arcana_mace_i00.png` and `etc_blessed_scrl_of_ench_wp_s_i05.png`.

### Skill icons (214 files, included)

Folder: `public/images/skills/`. The icons are 32 × 32 px PNG files from L2Hub. The file name contains the skill ID.

## Music (15 files, included)

Folder: `src/assets/music/`. Use `.mp3`, `.ogg` or `.m4a` files. MP3 operates in all browsers.

The file name is the `slug` of the town in `src/data/towns.ts`. After you change a file, build the site again.

- `talking-island.m4a`
- `elven-village.m4a`
- `dark-elven-village.m4a`
- `orc-village.mp3`
- `dwarven-village.mp3`
- `gludin.mp3`
- `gludio.m4a`
- `dion.mp3`
- `giran.m4a`
- `oren.mp3`
- `hunters-village.mp3`
- `heine.mp3`
- `aden.mp3`
- `rune.mp3`
- `goddard.m4a`

Floran and Schuttgart are not in the quiz.

## Data

- The class data is in `src/data/classes.ts`. The source is the [L2Hub Interlude database](https://l2hub.info/il/classes).
- The item data is in `src/data/items.ts`. The source is the [L2Hub item database](https://l2hub.info/il/items). A comment in the file lists the items that are not in the game.
- The skill data is in `src/data/skills.ts`. Each skill belongs to exactly one class, also when you count the skills from the earlier classes. Abyss Walker has no such skill, so it is never the answer.
- Some items have the same attributes, for example Square Shield and Plate Shield. Each of them wins.
- Lines with `TODO: verify` have a weapon value that the source does not confirm.
- A test makes sure that no two classes have the same attribute combination.
- All players have the same puzzle on the same UTC day. The browser calculates the answer from the day, so no server is necessary. "Tréning" is different: its answers are random for each player.
- A new puzzle starts each day at midnight UTC. A puzzle that is not solved then ends, and its guesses are gone.
- After a win, a button opens the next mode that the player did not solve today. "Tréning" is not included.
- Each mode, also "Tréning", permits one win on each UTC day. The browser applies this limit.
- Each answer occurs one time in each cycle. The same answer does not occur two times in a row.
- If you add, remove or move an entry in the data, the answers change. Players with an old version of the page then have a different puzzle until they reload it.

Fan-made project, not affiliated with NCSoft.
