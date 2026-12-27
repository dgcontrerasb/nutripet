/** Límite por debajo del máximo que acepta el guardado en la nube (150.000 caracteres). */
const MAX_PHOTO_CHARS = 140_000;
const MAX_SIDE = 720;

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

    let side = MAX_SIDE;
    let quality = 0.75;
    for (;;) {
      const scale = Math.min(1, side / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('No se pudo preparar la foto');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= MAX_PHOTO_CHARS || side <= 256) return data;
      if (quality > 0.55) quality -= 0.1;
      else side = Math.round(side * 0.8);
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
