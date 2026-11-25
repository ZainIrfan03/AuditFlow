import { logoContent, logoRules } from '../constants/logo.ts';

export function getLogoFileError(file: { size: number; type: string }, header?: Uint8Array) {
  if (!logoRules.acceptedTypes.includes(file.type)) return logoContent.errors.type;
  if (file.size > logoRules.maximumBytes) return logoContent.errors.size;
  if (file.size === 0) return logoContent.errors.invalid;
  if (!header) return undefined;
  const isPng = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte);
  const isJpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
  const isWebp = String.fromCharCode(...header.slice(0, 4)) === 'RIFF' && String.fromCharCode(...header.slice(8, 12)) === 'WEBP';
  if (!(file.type === 'image/png' && isPng || file.type === 'image/jpeg' && isJpeg || file.type === 'image/webp' && isWebp)) return logoContent.errors.invalid;
  return undefined;
}

export async function readLogoFile(file: File): Promise<string> {
  const fileError = getLogoFileError(file);
  if (fileError) throw new Error(fileError);
  const signatureError = getLogoFileError(file, new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (signatureError) throw new Error(signatureError);

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error(logoContent.errors.invalid));
    reader.onerror = () => reject(new Error(logoContent.errors.invalid));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = dataUrl;
  try { await image.decode(); } catch { throw new Error(logoContent.errors.invalid); }
  if (image.naturalWidth > logoRules.maximumDimension || image.naturalHeight > logoRules.maximumDimension) throw new Error(logoContent.errors.dimensions);
  return dataUrl;
}
