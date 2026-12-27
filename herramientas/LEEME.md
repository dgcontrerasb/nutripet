# Herramientas del rediseño

No forman parte de la app: sirven para crear figuras y comprobar los alimentos.

## Prueba de alimentos
Desde la carpeta del proyecto: `npx tsx herramientas/prueba-alimentos.mts`. Debe terminar en `FALLOS 0`.

## Figuras 3D (`figuras-3d/`)
Necesitan Blender 5.3 y, para `post.py` y `hoja.py`, Python con `pillow` y `numpy`.

- `kit.py`, `foods.py`: base y figuras anteriores.
- `alimentos2.py`: los 54 alimentos nuevos.
- `extra.py`, `carnet.py`: perro, gato, cepillo de dientes y carnet.

Desde `figuras-3d/`, con la carpeta `out/` ya creada:

    blender -b --factory-startup --python alimentos2.py -- 512 64 all
    blender -b --factory-startup --python extra.py -- 512 64 out perro gato
    python post.py 256

El resultado queda en `out/final/*.webp`; se copia a `public/alimentos/`.
`hoja.py` junta varias figuras en una imagen para revisarlas.

## Iconos de la app instalada
Desde la carpeta del proyecto: `python herramientas/iconos-pwa.py` (necesita `pillow`). Crea en `public/iconos/` los iconos y las pantallas de apertura de iPhone. La entrada animada está en `index.html` (`.app-intro`).
