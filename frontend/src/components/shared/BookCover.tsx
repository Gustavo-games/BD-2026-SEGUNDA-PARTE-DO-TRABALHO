import { BookOpen } from 'lucide-react';
import { books } from '@/mocks/library';
export function BookCover({ id }: { id: number }) {
  const book = books[id];
  return (
    <div
      style={{ background: book.color }}
      className="relative w-[72px] aspect-[2/3] shrink-0 rounded-sm border-4 border-[#e5dfd2] shadow-sm flex flex-col justify-between p-1.5 text-center text-[#f3e7c6] font-serif"
    >
      <span className="text-[7px] uppercase tracking-wide">{book.author}</span>
      <div className="border-y border-[#e5d6ab]/60 py-2">
        <BookOpen size={20} className="mx-auto opacity-70" />
        <div className="text-[11px] leading-tight mt-1">{book.title}</div>
      </div>
      <span className="text-[6px] tracking-widest">CLÁSSICOS</span>
    </div>
  );
}
