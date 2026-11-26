export function isCalendlyEventUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'calendly.com' || url.hostname === 'www.calendly.com') &&
      !url.port && !url.username && !url.password &&
      url.pathname.split('/').filter(Boolean).length >= 2;
  } catch {
    return false;
  }
}
