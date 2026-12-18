export const avatarTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const maxAvatarBytes = 10 * 1024 * 1024;

export async function prepareProfilePhoto(file: File) {
  const source = URL.createObjectURL(file);
  const image = new Image();

  try {
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    const size = 192;
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo canvas unavailable');

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const x = (image.naturalWidth - side) / 2;
    const y = (image.naturalHeight - side) / 2;
    context.fillStyle = '#14121d';
    context.fillRect(0, 0, size, size);
    context.drawImage(image, x, y, side, side, 0, 0, size, size);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Could not encode photo'));
      }, 'image/jpeg', 0.86);
    });
    const preview = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return { blob, preview };
  } finally {
    URL.revokeObjectURL(source);
  }
}
