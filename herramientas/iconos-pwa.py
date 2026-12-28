"""Iconos de la app instalada y pantallas de apertura de iPhone. Necesita pillow.
Desde la carpeta del proyecto: python herramientas/iconos-pwa.py"""
from pathlib import Path
from PIL import Image

# Fondo oscuro: Android deja una línea gris en el borde del icono y sobre claro se nota
FONDO = (28, 36, 31)
SALIDA = Path("public/iconos"); SALIDA.mkdir(exist_ok=True)
# ancho, alto y densidad de cada iPhone (en vertical)
IPHONES = [(375, 667, 2), (414, 896, 2), (375, 812, 3), (390, 844, 3), (393, 852, 3), (402, 874, 3),
           (414, 896, 3), (428, 926, 3), (430, 932, 3), (440, 956, 3)]

logo = Image.open("public/logo.png").convert("RGBA")
perro = logo.crop((150, 30, 545, 425)); perro = perro.crop(perro.getchannel("A").getbbox())
claro = Image.new("RGBA", perro.size, (244, 239, 230, 255)); claro.putalpha(perro.getchannel("A")); perro = claro

def centrar(figura, ancho, alto, tam):
    f = figura.resize((round(tam), round(tam * figura.height / figura.width)), Image.LANCZOS)
    fondo = Image.new("RGB", (ancho, alto), FONDO)
    fondo.paste(f, ((ancho - f.width) // 2, (alto - f.height) // 2), f)
    return fondo

def guardar(imagen, nombre):
    imagen.quantize(64).save(SALIDA / nombre, optimize=True)

# Piezas de la entrada animada (index.html): la silueta y el nombre por separado
perro.resize((480, round(480 * perro.height / perro.width)), Image.LANCZOS).save(SALIDA / "silueta.webp", quality=90)
nombre = Image.open("public/logo.png").convert("RGBA").crop((590, 130, 1460, 415))
nombre = nombre.crop(nombre.getchannel("A").getbbox())
# Letras negras y grises en crema; el verde, un poco más vivo para leerse sobre oscuro
nombre.putdata([(30, 185, 125, a) if g - r > 40 else (244, 239, 230, a) for r, g, b, a in nombre.get_flattened_data()])
nombre = nombre.resize((600, round(600 * nombre.height / nombre.width)), Image.LANCZOS)
nombre.save(SALIDA / "nombre.webp", quality=90)
print(f"    <!-- silueta 480 x {round(480 * perro.height / perro.width)}, nombre 600 x {nombre.height} -->")

# La silueta mide lo mismo en todos para que enlace con la entrada animada
for n in (192, 512):
    guardar(centrar(perro, n, n, n * 0.56), f"icono-{n}.png")
    guardar(centrar(perro, n, n, n * 0.56), f"icono-recortable-{n}.png")  # Android lo recorta en círculo
guardar(centrar(perro, 180, 180, 180 * 0.68), "icono-iphone.png")
for w, h, d in IPHONES:
    guardar(centrar(perro, w * d, h * d, 152 * d), f"apertura-{w * d}x{h * d}.png")
    print(f'    <link rel="apple-touch-startup-image" media="(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: portrait)" href="/iconos/apertura-{w * d}x{h * d}.png" />')
