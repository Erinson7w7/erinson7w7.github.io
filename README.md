# fondos vivos

- `index.html` — galería pública (sin clave): elige un fondo, juégalo, descarga PNG o HTML.
- `notas.html` — la sesión de la clave y las notas (usa `datos/notas.json`, el mismo de siempre).
- `motor/motor.js` — canvas, loop, dedo/cursor, render a PNG.
- `fondos/<nombre>/fondo.js` — un fondo por carpeta.
- `fondos/lista.js` — qué fondos aparecen (lo genera `python3 tools/listar.py`).

## Fondo nuevo
1. Copia `fondos/_plantilla/` → `fondos/lluvia/` y cambia el `id`.
2. `python3 tools/listar.py`
3. Súbelo a GitHub. Aparece solo en la galería.

## Descargas
- PNG: tamaño de celular/laptop/4K, o "lo que veo ahora". Cada descarga sale distinta.
- HTML: un solo archivo, sin internet. En Windows sirve como fondo interactivo con Lively Wallpaper o Wallpaper Engine.
- Link directo a un fondo: `index.html#burbujas`

## Probar en local
`python3 -m http.server` y abre http://localhost:8000 (las notas necesitan servidor para leer el json).
