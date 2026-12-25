# Quiet horse

A calm horse game that runs in the browser, built with three.js.

Pick a coat, choose a pace, and watch your horse travel through the mountains, Texas, or an English lane. Running brings mud. Rest and brush it off to open the next place. There are no timers and nothing to lose.

## Run it

```sh
python3 -m http.server 8771 --bind 127.0.0.1
```

Then open http://127.0.0.1:8771. It needs a connection the first time, for three.js and the fonts.

## Change it

Edit the files in `src/`, then run `./build.sh`. `index.html` is generated, so don't edit it by hand.

| File | What it holds |
| --- | --- |
| `0-page.html` | Page, styles and interface markup |
| `1-util.js` | Maths helpers, noise, the shape sculptor |
| `2-horse.js` | Body shape, skeleton, coat shader |
| `3-gait.js` | Walk, trot, canter, gallop, mane and tail |
| `4-props.js` | Trees, rocks, fences, animals, cottage |
| `5-world.js` | The three places, sky, land, scenery tiles |
| `6-game.js` | Coats, mud, brushing, sound, menus, main loop |

## Check it

`./build.sh dev` writes `dev.html`. Open it and run these in the console:

- `jumps()` lists joints that snap instead of moving smoothly. Each pace should be empty.
- `await sweep()` measures text contrast in every place, as [worst, typical].
- `await fits()` finds controls that overlap, run off screen or are too small to tap.
- `await live(1)` measures live frame timing at a pace from 0 to 4.
