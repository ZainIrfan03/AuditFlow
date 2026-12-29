import { useEffect } from 'react';
import { productName } from '../constants/brand';

export function useDocumentTitle(pageTitle: string) {
  useEffect(() => {
    document.title = `${pageTitle} | ${productName}`;
  }, [pageTitle]);
}
