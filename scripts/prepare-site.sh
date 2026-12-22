#!/bin/sh
set -eu

site="${1:?Indicare la cartella di destinazione}"
mkdir -p "$site/world" "$site/creatures" "$site/audio"
cp index.html style.css app.js game.js "$site/"
cp -R world/generated "$site/world/"
cp -R creatures/generated "$site/creatures/"
cp -R audio/generated "$site/audio/"
cp -R input ui "$site/"
