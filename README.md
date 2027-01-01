<p align="center"><img src="icon-192.png" width="120" alt="A dancer leaning like a compass needle inside a ring of four colours"></p>

# Dance Cycle

A free-dance companion for your phone, tablet or computer. Put some music on, tap ▶, and it leads you through a dance in four phases. It's free, needs no account and works offline once installed.

## Open it, or install it

**👉 https://m0jpi.github.io/Dance-Cycle/**

It runs in the browser as it is. To keep it on your phone like any other app:

- **Android:** open the link in Chrome, tap **⋮**, then **Install app** (or **Add to Home screen**).
- **iPhone or iPad:** open the link in Safari, tap **Share**, then **Add to Home Screen**.
- **Computer:** open the link in Chrome and use the install icon in the address bar.

New versions arrive by themselves. If you still see the old one, close the app and open it again.

## What's inside

- **Guided** gives you one animated movement at a time, through the four phases: Open Attention, Enter, Explore and Settle.
- **Free dance** gives you the phase and leaves the rest to you.
- **Massage** goes once round the body: friendly, everyday and non-sexual.
- **Movements** holds 260 animated movements: dance, warm-ups, yoga and massage. Some are sensual. Guided sessions leave those out unless you turn them on in ☰.
- **Themes** give a dance a thread to follow: one of ten movement resources, or a pair from the 4×4 weave. **Let chance choose** picks one for you, with one of Laban's eight efforts to try it with.
- **Playlists** keep the movements in step with 22 sets of songs.

The app can't hear your music. Start a playlist in Spotify and tap ▶ at the same moment. If the two drift apart, tap the song you're on in the song list.

Your settings stay on your device. The app doesn't collect or send anything.

## Changing it, or hosting your own copy

The files at the top level are the app, just as they run. This repository is served by GitHub Pages from the top folder of `main`, so whatever is pushed there goes live within a few minutes.

1. Change what you like, and open the app through a local server to look at it: `python3 -m http.server`.
2. Run `python3 build/build.py`. It updates `sw.js`, so installed copies fetch the new version.
3. Run `python3 tests/test_app.py`. It needs Google Chrome and `pip install playwright`, and takes about a minute. It prints only what fails, and the count; add `-v` to see every check.
4. Push to `main`. GitHub runs the same tests on every push and shows a tick or a cross beside it. Pages publishes either way, so test before you push.

For your own copy, fork the repository and turn on Pages (**Settings → Pages → Deploy from a branch → main, / (root)**), or put the files on any static host that uses https.

Opening `index.html` straight from a folder works for a look, but it can't be installed that way.

## Files

`data.js` the words for phases, resources and massage · `playlists.js` the playlists · `content.js` the movements' words · `weave.js` the 4×4 pairs · `figure.js`, `moves.js`, `extra.js`, `turn.js`, `massage.js`, `more.js`, `poses.js` the animation · `dance.js` the Dance tab · `library.js` the Movements tab · `app.js` start-up · `sw.js` offline use · `build/build.py` keeps `sw.js` up to date · `tests/test_app.py` the tests.

## Credits and licence

The names of the four phases and ten movement resources, the four dimensions and the four hungers come from the Open Floor curriculum by [Open Floor International](https://openfloor.org/our-curriculum/), licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The descriptions, colours, timings and movement pairings are this app's own. The app's Open Floor-based text is shared under the same licence. Open Floor International hasn't reviewed or endorsed this app.

Float, flick, glide, dab, wring, slash, press and punch are Rudolf Laban's efforts. Fonts: Gelasio and Carlito, both under the SIL Open Font License.

The figures are sketches, not targets. This isn't medical advice.
