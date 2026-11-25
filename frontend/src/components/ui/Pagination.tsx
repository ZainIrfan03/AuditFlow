import { ChevronLeft, ChevronRight } from 'lucide-react';
import { paginationContent } from '../../constants/ui';
import '../../styles/pagination.css';

interface PaginationProps { page: number; totalPages: number; onPageChange: (page: number) => void }

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return <nav className="pagination" aria-label={paginationContent.label}><button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label={paginationContent.previous}><ChevronLeft size={16} /></button><span>{paginationContent.page} <strong>{page}</strong> {paginationContent.of} {totalPages}</span><button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label={paginationContent.next}><ChevronRight size={16} /></button></nav>;
}
