import { Button } from './Button';
export function Pagination({
  count,
  page,
  setPage,
  size,
}: {
  count: number;
  page: number;
  setPage: (page: number) => void;
  size: number;
}) {
  const pages = Math.max(1, Math.ceil(count / size));
  return (
    <div className="p-4 flex items-center justify-between gap-2 sub">
      <span>
        Mostrando {count ? page * size + 1 : 0}–{Math.min(count, (page + 1) * size)} de {count}{' '}
        registros
      </span>
      <div className="flex gap-1">
        <Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>
          ‹
        </Button>
        {Array.from({ length: pages }, (_, index) => (
          <Button
            key={index}
            variant={page === index ? 'primary' : 'outline'}
            onClick={() => setPage(index)}
          >
            {index + 1}
          </Button>
        ))}
        <Button variant="outline" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>
          ›
        </Button>
      </div>
    </div>
  );
}
