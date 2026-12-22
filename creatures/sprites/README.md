# Sprite delle creature

`SpriteRegistry` associa gli ID del catalogo a sprite-sheet opzionali in `SPRITE_ASSETS`. Le viste o animazioni non registrate vengono generate deterministicamente da `pixelArtGenerator.ts` in base a ID, anatomia, tipo e bioma. I file generati sono in `creatures/generated/sprites/`.

Per aggiungere un'immagine, mettila in `creatures/sprites/assets/` e registra in `SPRITE_ASSETS` una voce per ID, vista e animazione, ad esempio:

```ts
"#001": {
  "battle-enemy": {
    idle: { src: "creatures/sprites/assets/001-enemy-idle.png", frameWidth: 128, frameHeight: 128, frames: 4, columns: 4 }
  }
}
```

Le righe dello sprite-sheet sono ordinate da sinistra a destra e dall'alto in basso. Sono previste le viste `thumbnail` (64×64), `portrait` e `battle-enemy`/`battle-player` (128×128), `overworld` (32×32); le animazioni sono `idle`, `attack`, `damage`, `capture` e `move`. Le immagini registrate vengono scalate senza interpolazione. Se il caricamento fallisce o il foglio è troppo piccolo, la console segnala il problema e viene visualizzato il fallback procedurale.

`new SpriteRegistry().draw(canvas, id, { view, animation, frame })` disegna un fotogramma. Il chiamante governa tempi, cicli e transizioni: la pipeline non implementa incontri, battaglie o catture.
