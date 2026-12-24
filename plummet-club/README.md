# Plummet Club

An original 3D cliff-diving game for the browser: hold to wind up, let go to leap, tuck to spin, open out to land clean. Plain JavaScript modules and Three.js, no build step, no downloaded art or audio.

    npm start            # then open http://localhost:8080
    npm test             # physics, rules, fuzzing, and a bot that flies every dive
    npm run test:browser # real key, mouse, touch and simulated controller play (needs Playwright)

## Controls

| | Keyboard and mouse | Controller | Touch |
|---|---|---|---|
| Wind up, then tuck | Space or mouse button | A | Hold the screen |
| Pike / star | S / W | X / Y | Buttons |
| Lean | Left and right, or A / D | Stick | Arrow buttons |
| Twist | Q / E | LB / RB | Buttons |
| Take-off | 1 to 5 | Up / down | Buttons |
| Camera, retry, pause | C, R, Esc | View, -, Start | Buttons |

## How the physics works

`js/physics.js` simulates 13 rigid segments with XPBD at 720 steps a second. Muscles are torque-limited and push equally on both neighbours, so angular momentum is conserved and spin speed comes only from body shape. The same drag law, with different densities, handles air and water.

`js/dive.js` adds what a player needs on top. Three things there are assists, not pure physics: a balance controller that keeps the somersault square, a small lean correction, and a gentle swim to the surface. Twist speed uses the torque-free formula `L sin(tilt) (1/I3 - 1/I1)`, so slim shapes twist fast and tucks barely twist. On the platform the diver is posed, and is handed to the simulation at take-off.

## Where things are

`data.js` holds divers, outfits, locations and goals. Star targets are computed from each goal in `scoring.js`. `progress.js` is saving, levels and dailies. `world.js`, `water.js`, `build.js`, `character.js` and `fx.js` draw it; `audio.js` synthesises every sound.

Three.js r170 is vendored in `vendor/` under its MIT licence.
