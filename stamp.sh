#!/bin/sh
# Run before every commit. Gives each file in index.html a stamp made from its contents,
# so a browser can never pair an old page with new code. app.js uses the same stamp to spot a new version.
cd "$(dirname "$0")" || exit 1
v=$(cat scene.js store.js sound.js weather.js app.js style.css | sha1sum | cut -c1-8)
sed -i -E "s/(scene|store|sound|weather|app)\.js(\?v=[0-9a-f]*)?\"/\1.js?v=$v\"/g; s/style\.css(\?v=[0-9a-f]*)?\"/style.css?v=$v\"/" index.html
echo "$v"
