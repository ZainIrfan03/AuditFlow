export const logoContent = {
  title: 'Agency logo',
  description: 'PNG, JPG, or WebP. Up to 2 MB.',
  upload: 'Upload logo', replace: 'Replace logo', remove: 'Remove', reading: 'Checking image...',
  placeholder: 'Your logo',
  previewNote: 'The logo stays in this preview until refresh. File storage will be connected with the backend.',
  errors: {
    type: 'Choose a PNG, JPG, or WebP image.',
    size: 'Choose an image no larger than 2 MB.',
    invalid: 'This file could not be read as a valid image. Please choose another image.',
    dimensions: 'Use a logo no larger than 4096 × 4096 pixels.',
  },
};

export const logoRules = {
  acceptedTypes: ['image/png', 'image/jpeg', 'image/webp'],
  accept: 'image/png,image/jpeg,image/webp',
  maximumBytes: 2 * 1024 * 1024,
  maximumEncodedLength: 2_800_000,
  maximumDimension: 4096,
  dataUrlPattern: /^(?:|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})$/,
};
