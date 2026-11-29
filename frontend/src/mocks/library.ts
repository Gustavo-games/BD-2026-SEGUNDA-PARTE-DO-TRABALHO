import type { Book, Copy, Loan, Transfer, Wait } from '@/types/library';

export const libraries = ['Central', 'Campus Norte', 'Campus Sul'];
export const books: Book[] = [
  ['Dom Casmurro', 'Machado de Assis', 84, 68, 24, '#71333a'],
  ['O Cortiço', 'Aluísio Azevedo', 62, 54, 20, '#96734a'],
  ['A hora da estrela', 'Clarice Lispector', 56, 42, 18, '#233e64'],
  ['Capitães da Areia', 'Jorge Amado', 48, 36, 16, '#865b3f'],
  ['Vidas secas', 'Graciliano Ramos', 38, 20, 22, '#ab7035'],
  ['Memórias póstumas de Brás Cubas', 'Machado de Assis', 24, 8, 20, '#314d39'],
  ['Quincas Borba', 'Machado de Assis', 0, 0, 2, '#bb795a'],
  ['O alienista', 'Machado de Assis', 0, 0, 4, '#32656b'],
  ['São Bernardo', 'Graciliano Ramos', 0, 0, 2, '#c18b39'],
  ['Laços de família', 'Clarice Lispector', 0, 0, 1, '#a16a72'],
  ['Angústia', 'Graciliano Ramos', 0, 0, 3, '#344555'],
].map(([title, author, consults, loans, total, color], id) => ({
  id,
  title: String(title),
  author: String(author),
  consults: Number(consults),
  loans: Number(loans),
  total: Number(total),
  color: String(color),
}));

export const people = [
  'Ana Beatriz Lima',
  'Pedro Henrique',
  'Juliana Martins',
  'Lucas Ferreira',
  'Camila Rodrigues',
  'Rafael Almeida',
  'Sofia Almeida',
  ...Array.from({ length: 11 }, (_, i) => `Leitor ${i + 8}`),
];

const loans: Loan[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  book: i % 6,
  person: people[i % 18],
  library: libraries[[0, 1, 0, 2, 1, 0][i % 6]],
  days: [14, 11, 10, 8, 5, 3][i % 6],
  code: `EX-${String(482 + i).padStart(5, '0')}`,
}));
loans[6] = { ...loans[6], book: 0, person: 'Sofia Almeida', days: 12, library: 'Central' };
loans[18] = { ...loans[18], book: 2, person: 'Sofia Almeida', days: 7, library: 'Campus Norte' };
loans[19] = { ...loans[19], book: 4, person: 'Sofia Almeida', days: 3, library: 'Central' };

const copies: Copy[] = books.flatMap((b) =>
  Array.from({ length: b.total }, (_, i) => ({
    id: `EX-${String(1000 + b.id * 100 + i).padStart(5, '0')}`,
    book: b.id,
    library: libraries[i % 3],
    free: b.id === 0 ? false : b.id >= 5 ? i < (b.id === 5 ? 3 : b.total) : i < 4,
  })),
);
loans.forEach((l) => {
  const copy = copies.find((c) => c.book === l.book && !c.free && !c.id.startsWith('EX-00'));
  if (copy) {
    copy.id = l.code;
    copy.library = l.library;
  }
});
const waits: Wait[] = [18, 11, 14, 9, 7].flatMap((n, book) =>
  Array.from({ length: n }, (_, i) => ({
    id: book * 100 + i,
    book,
    person: people[i % people.length],
    library: 'Central',
    date: `2026-11-${26 + Math.min(2, Math.floor(i / 2))}T09:15`,
  })),
);
const transfers: Transfer[] = [
  {
    id: 1,
    book: 2,
    code: 'EX-00732',
    from: 'Central',
    to: 'Campus Norte',
    date: '2026-11-28T09:42',
  },
  { id: 2, book: 4, code: 'EX-00319', from: 'Campus Sul', to: 'Central', date: '2026-11-27T16:15' },
  {
    id: 3,
    book: 1,
    code: 'EX-01198',
    from: 'Campus Norte',
    to: 'Campus Sul',
    date: '2026-11-27T11:08',
  },
  { id: 4, book: 3, code: 'EX-02055', from: 'Central', to: 'Campus Sul', date: '2026-11-26T14:30' },
];

export const initialLibraryData = { loans, copies, waits, transfers, alerts: [] as number[] };
