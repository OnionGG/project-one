# Project One: future ideas

## The street
- Weather extras: snow settling on roofs and pavement, umbrellas, people dressed for the weather
- Real house lights: turn the lights in the street houses on and off to suit the real time of day. For now they only look dimmer in daylight
- Leaf art: the tree leaves look more like a fluid drawing than pixel art. Look into why, and consider matching them to the ivy on number 51 (`foliage()` in `plane()`, and the ivy at the end of `house()`, both in `scene.js`)
- Seasons: the plane tree is its own piece (`plane()` in `scene.js`) and takes its leaf colours and thickness as settings, so it can bud, go green, turn gold, go bare and carry snow, and carry on swaying in the wind
- Cars driving past
- Updated art, possibly from supplied images

## Sound
- Recorded sounds: replace the generated rain, tap and pencil scribble with Epidemic Sound files, to be supplied. Check that the licence covers use inside an app before publishing
- Individual sounds for different buttons (water, steps, protein)
- Music

## The planner
- Goal times and timers
- Fix whatever annoys us in other habit apps (to discuss)

## Before publishing
- Weather data: Open-Meteo is free for non-commercial use only. If the app is sold, take a paid plan or switch service
- First time and returning users: review what someone sees the first time they open the app compared with when they've used it for several days in a row

## Last: the two builds
- Private build = this core + Gmail, Claude check-ins and iPad/PC sync
- Public build = this core + its own sign-in and storage
- Both plug in through store.js and the #addons slot, so the core is shared
