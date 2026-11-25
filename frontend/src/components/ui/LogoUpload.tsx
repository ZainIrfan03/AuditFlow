import { useId, useRef } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import { logoContent, logoRules } from '../../constants/logo';
import '../../styles/logo-upload.css';

interface LogoUploadProps { logoDataUrl: string; agencyName: string; isUploading: boolean; error?: string; onUpload: (file: File) => Promise<void>; onRemove: () => void }

export function LogoUpload({ logoDataUrl, agencyName, isUploading, error, onUpload, onRemove }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  return <div className="logo-upload"><label className="logo-upload-label" htmlFor={inputId}>{logoContent.title}</label><div className="logo-upload-box"><div className="logo-upload-thumbnail">{logoDataUrl ? <img src={logoDataUrl} alt={agencyName} /> : <ImagePlus size={24} aria-hidden="true" />}</div><div className="logo-upload-content"><p>{logoContent.description}</p><div className="logo-upload-actions"><input ref={inputRef} id={inputId} type="file" className="sr-only" accept={logoRules.accept} disabled={isUploading} aria-describedby={`${inputId}-note${error ? ` ${inputId}-error` : ''}`} onChange={(event) => { const selectedFile = event.target.files?.[0]; event.target.value = ''; if (selectedFile) void onUpload(selectedFile); }} /><button type="button" className="logo-upload-button" disabled={isUploading} onClick={() => inputRef.current?.click()}><Upload size={13} aria-hidden="true" />{isUploading ? logoContent.reading : logoDataUrl ? logoContent.replace : logoContent.upload}</button>{logoDataUrl && <button type="button" className="logo-remove-button" disabled={isUploading} onClick={onRemove}>{logoContent.remove}</button>}</div></div></div><p className="logo-upload-note" id={`${inputId}-note`}>{logoContent.previewNote}</p><div aria-live="polite">{error && <p className="input-field-error" id={`${inputId}-error`}>{error}</p>}</div></div>;
}
