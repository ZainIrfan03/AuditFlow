import { LoaderCircle } from 'lucide-react';
import { uiContent } from '../../constants/ui';
import '../../styles/page-loading.css';

export function PageLoading() {
  return <div className="page-loading" role="status"><LoaderCircle size={24} aria-hidden="true" /><span>{uiContent.loadingPage}</span></div>;
}
