# Herramientas del rediseño de NutriPet

Rama aparte: **no se une a `main` ni a `rediseno-inicio`** y no se publica en Vercel.

## Pruebas (`pruebas/`)
Navegador + Firebase simulado en la propia máquina. No tocan la cuenta ni los datos reales.
Necesitan Node, Java, Playwright con Chromium y Python con Pillow y numpy.

    bash pruebas/preparar.sh /ruta/al/repo          # repetir tras cada cambio (recompila)
    export NUTRIPET=/ruta/al/repo
    bash pruebas/correr.sh "rc cel" "fd f360"       # solo lo tocado
    bash pruebas/correr.sh todo                     # completa: antes de publicar (partir en dos si hay límite de tiempo)

| Zona tocada | Pruebas |
|---|---|
| Recetas, Marcas | `rc cel` `rc gato` `rc oscuro` `rc marcas` `rc marcas2` `rc marcasen invitado` `rc barf ingles` |
| Semáforo, Sus datos, Raza | `ft` `fd f360 f768` `fd f390d f1366` `fd f1918d fen` |
| Porciones y costos | `gt kibble barf pegado` `gt mixta gato ingles` `cal cal` `cal2 guest` |
| Salud | `sa vac exp` `sa rut lnk` `sa aud` `sa tam` `sa largo` |
| QR y ficha pública | `qr` `qf` |
| Mascotas, cuenta, sincronización | `m1` `m3` `m4` `w3` `y` `t` `dt` |
| Fotos | `tq` `tj` `tp` `tg` |
| Medidas en celular | `aud` `ov` |

Capturas: `rc-*.png`, `gt-*.png`. Unirlas: `python3 sh.py salida.png 1500 f360-sem:360 f390d-rec:390`.

## Figuras 3D (`figuras/`)
Con el módulo `bpy` de Python (5.x). Desde esa carpeta:

    python foods.py 512 64 zanahoria          # alimentos, platos y bolsas
    python salud3.py 512 64 agua out          # salud
    python3 post.py 256                       # recorta y deja out/final/*.webp

Copiar el `.webp` a `public/alimentos/`. Figuras de color, sin fondo, de 5 a 15 KB; nada casi blanco.
