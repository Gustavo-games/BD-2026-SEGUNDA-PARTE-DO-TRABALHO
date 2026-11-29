import type {
  Book,
  GiroRow,
  Library,
  OverdueLoan,
  QueueEntry,
  QueueRanking,
  Recommendation,
  Transfer,
} from "@/types/library";
import type {
  BookDto,
  GiroRowDto,
  LibraryDto,
  OverdueLoanDto,
  QueueEntryDto,
  QueueRankingDto,
  RecommendationDto,
  TransferDto,
} from "./library-api";

export const toLibrary = (dto: LibraryDto): Library => ({
  id: dto.bib_no,
  name: dto.nome,
});

export const toBook = (dto: BookDto): Book => ({
  isbn: dto.isbn,
  title: dto.titulo,
  category: dto.categoria,
  publisher: dto.editora,
});

export const toOverdueLoan = (dto: OverdueLoanDto): OverdueLoan => ({
  copyId: dto.id_exemplar,
  title: dto.livro,
  person: dto.usuario,
  library: dto.biblioteca,
  expectedReturn: dto.expectativa_fim,
  overdueDays: dto.dias_atraso,
});

export const toQueueEntry = (dto: QueueEntryDto): QueueEntry => ({
  title: dto.livro,
  person: dto.usuario,
  enteredAt: dto.data_hora,
  isbn: dto.isbn,
  cpf: dto.cpf,
});

export const toTransfer = (dto: TransferDto): Transfer => ({
  title: dto.livro,
  copyId: dto.codigo_exemplar,
  origin: dto.origem,
  destination: dto.destino,
  createdAt: dto.data_ini,
});

export const toQueueRanking = (dto: QueueRankingDto): QueueRanking => ({
  title: dto.livro,
  count: Number(dto.tamanho_fila),
});

export const toRecommendation = (
  dto: RecommendationDto,
): Recommendation => ({
  isbn: dto.isbn,
  title: dto.titulo,
  sameCategory: dto.mesma_categoria,
  commonAuthors: dto.autores_comuns,
  commonKeywords: dto.palavras_comuns,
  availableCopies: dto.exemplares,
});

export const toGiroRow = (dto: GiroRowDto): GiroRow => {
  const consultations = Number(dto.consultas ?? 0);
  const loans = Number(dto.emprestimos ?? 0);
  const copies = Number(dto.exemplares ?? 0);
  const total = Number(dto.total ?? consultations + loans);

  return {
    title: dto.livro,
    library: dto.biblioteca,
    consultations,
    loans,
    copies,
    total,
    turnover: Number(
      dto.giro ?? dto.media_consultas ?? (copies ? total / copies : 0),
    ),
  };
};
