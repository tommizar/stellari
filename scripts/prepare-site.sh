#!/bin/sh
set -eu

site="${1:?Indicare la cartella di destinazione}"
mkdir -p "$site/world" "$site/creatures/sprites" "$site/audio"
cp index.html style.css app.js game.js favicon.svg "$site/"
cp -R world/generated "$site/world/"
cp world/space.js world/universe.js world/scanner.js "$site/world/"
cp -R creatures/generated "$site/creatures/"
cp -R creatures/sprites/assets "$site/creatures/sprites/"
cp -R audio/generated "$site/audio/"
cp -R input ui "$site/"
