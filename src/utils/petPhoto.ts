/** Límite por debajo del máximo que acepta el guardado en la nube (150.000 caracteres, unos 100 KB de foto). */
const MAX_PHOTO_CHARS = 140_000;
/** Lado corto: es el que decide la nitidez, porque la app siempre muestra la foto recortada para llenar su cuadro. */
const MAX_SHORT_SIDE = 960;
const MIN_SHORT_SIDE = 256;
/** Lo que sobra de una foto muy alargada nunca se ve; recortarlo deja más calidad para lo demás. */
const MAX_RATIO = 4 / 3;
/** Por debajo de este lado corto, la foto se ve borrosa si llena el cuadro grande de Inicio en PC. */
export const SHARP_PHOTO_SIDE = 480;

const drawScaled = (source: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo preparar la foto');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Las fotos con transparencia quedan sobre blanco, no sobre negro
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
};

/** WebP pesa menos con la misma calidad. Los navegadores que no saben crearlo (Safari) usan JPEG. */
const encode = (canvas: HTMLCanvasElement, quality: number) => {
  const webp = canvas.toDataURL('image/webp', quality);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
};

/** Reduce la foto para que se vea nítida en grande sin superar el límite de guardado. */
export async function resizePetPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('No se pudo leer la foto'));
      img.src = url;
    });

    // Mismo encuadre que usa la app: centrado a lo ancho y un poco arriba a lo alto
    const sw = Math.min(img.width, img.height * MAX_RATIO);
    const sh = Math.min(img.height, img.width * MAX_RATIO);
    const sx = (img.width - sw) * 0.5;
    const sy = (img.height - sh) * 0.3;

    let side = Math.min(MAX_SHORT_SIDE, sw, sh);
    for (;;) {
      const scale = side / Math.min(sw, sh);
      const canvas = drawScaled(img, sx, sy, sw, sh, sw * scale, sh * scale);
      for (const quality of [0.82, 0.74, 0.66]) {
        const data = encode(canvas, quality);
        if (data.length <= MAX_PHOTO_CHARS) return data;
      }
      if (side <= MIN_SHORT_SIDE) return encode(canvas, 0.5);
      side = Math.max(MIN_SHORT_SIDE, Math.round(side * 0.88));
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
