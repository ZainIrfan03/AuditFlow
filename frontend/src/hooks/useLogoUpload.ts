import { useEffect, useRef, useState } from 'react';
import { logoContent } from '../constants/logo';
import { readLogoFile } from '../lib/logo-upload';

export function useLogoUpload(onLogoChange: (dataUrl: string) => void) {
  const requestId = useRef(0);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState('');
  useEffect(() => () => { requestId.current += 1; }, []);

  function clearLogoUpload() { requestId.current += 1; setIsUploadingLogo(false); setLogoError(''); }

  async function uploadLogo(file: File) {
    const currentRequest = ++requestId.current;
    setIsUploadingLogo(true);
    setLogoError('');
    try {
      const dataUrl = await readLogoFile(file);
      if (currentRequest === requestId.current) onLogoChange(dataUrl);
    } catch (error) {
      if (currentRequest === requestId.current) setLogoError(error instanceof Error ? error.message : logoContent.errors.invalid);
    } finally {
      if (currentRequest === requestId.current) setIsUploadingLogo(false);
    }
  }

  function removeLogo() { clearLogoUpload(); onLogoChange(''); }
  return { uploadLogo, removeLogo, clearLogoUpload, isUploadingLogo, logoError };
}
