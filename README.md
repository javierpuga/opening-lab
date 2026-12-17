# Opening Lab

[Practice openings](https://javierpuga.github.io/opening-lab/)

Play White or Black against moves chosen from rated Lichess games. Set your rating, make a move, and watch the reply. A move played in 52% of the games represented in the list has a 52% chance of being played. Every draw is independent, so rerolling can produce the same reply.

## Practice controls

| Control | Action |
| --- | --- |
| Move list | Select a White or Black move to review the position immediately after it |
| Left / Right | Review one move at a time |
| Up / Down | Jump to the start or the latest position |
| Time controls | Choose one or more game speeds for live practice |
| Reroll | Draw a fresh reply from the same position |
| Undo | Take back your last turn |
| Eye | Hide or show move frequencies |
| New line | Restart with your current color and rating |

Reviewing a line preserves its replies. Making a new move from an earlier position replaces the rest of the line. When a position runs out of recorded moves, the trainer stops.

## Game data and sign-in

The local book covers 11,270 positions, including the starting position. It uses a [July–September 2026 snapshot](https://github.com/Freddiekinns/chess-opening-explorer/tree/f3ae28245507aea2127f4a87c6bd0ca4dece898c/api/data/position-stats) of rated blitz, rapid and classical games. Four groups cover average ratings below 1400, 1400–1799, 1800–2199 and 2200+. The starting position uses all 20 first moves. Later positions include up to 12 replies.

Select **Sign in with Lichess** for the [live Opening Explorer](https://lichess.org/analysis#explorer). Under **Practice settings → Time controls**, select any combination of UltraBullet, Bullet, Blitz, Rapid, Classical and Correspondence. Live mode defaults to Bullet, Blitz, Rapid and Classical. The local book stores combined counts, so custom filters require live mode. Your browser remembers the live selection. Changing it at the end of a line draws a new reply to your last move. During review, changing the filter updates the frequencies and preserves the line.

Live mode requests all available moves in the corresponding Lichess rating group for the selected speeds. Weights are computed from wins, draws and losses added together for each legal reply. Result percentages are shown separately.

The web app uses OAuth with PKCE and requests no additional scopes. Each player signs in directly on Lichess. The browser keeps authorization for the tab session. The Mac app keeps authorization in memory. The current position and rating group go directly to Lichess. The trainer has no backend or shared account.

## Development

The site is a static HTML file served by GitHub Pages from the main branch and the docs folder. Opening the file directly works for offline play. To test web sign-in, serve the folder on localhost or HTTPS.

Use Node.js 24 to rebuild and run the tests from the repository root. Dependencies and data are bundled in src.

```sh
node src/build.js
node test/test.js
node test/sim.js
node test/flow.js web
node test/flow.js mac
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [the local trainer](http://127.0.0.1:8000/). The automated sign-in tests use mock responses. Commit the rebuilt docs/index.html with any source changes.

On Apple Silicon with the Xcode command-line tools installed, run `sh mac/build.sh` to build a locally signed Mac app in the build folder.

## Credits and license

Opening Lab is released under [GPL-3.0-or-later](LICENSE). The app includes [Chessground](https://github.com/lichess-org/chessground) with a custom theme, [chess.js 0.13.4](https://github.com/jhlywa/chess.js/tree/v0.13.4) with browser exports adapted, [Lichess opening names](https://github.com/lichess-org/chess-openings), and [Lichess game data](https://database.lichess.org/). The snapshot distribution notice is in [src/license](src/license). Original Chessground sources and notices are included in src/cg.json.
