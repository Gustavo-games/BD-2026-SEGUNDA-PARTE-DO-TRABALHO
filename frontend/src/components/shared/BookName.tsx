import { books } from '@/mocks/library';
export function BookName({ id }: { id: number }) {
  const book = books[id];
  return (
    <>
      <div className="font-medium">{book.title}</div>
      <div className="sub mt-1">{book.author}</div>
    </>
  );
}
