export function readableColor(hexColor: string) {
  const channels = hexColor.replace('#', '').match(/.{2}/g)?.map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  if (!channels || channels.length !== 3 || channels.some(Number.isNaN)) return '#0A0D0B';
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return luminance > 0.179 ? '#0A0D0B' : '#FFFFFF';
}
