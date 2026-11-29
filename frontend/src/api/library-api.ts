import { apiRequest } from "./client";

export interface LibraryDto {
  bib_no: number;
  nome: string;
}

export interface BookDto {
  isbn: string;
  titulo: string;
  categoria?: string;
  editora?: string;
}

export interface AvailableCopiesDto {
  disponiveis: number;
}

export interface ActiveCopiesDto {
  biblioteca: string;
  exemplares_ativos: number;
}

export interface CopyIdDto {
  id_exemplar: string;
}

export interface OverdueLoanDto {
  livro: string;
  id_exemplar: string;
  usuario: string;
  biblioteca: string;
  expectativa_fim: string;
  dias_atraso: number;
}

export interface UserOverdueDto {
  livro: string;
  biblioteca: string;
  data_prevista: string;
  dias_atraso: number;
}

export interface QueueEntryDto {
  livro: string;
  usuario: string;
  data_hora: string;
  isbn?: string;
  cpf?: string;
}

export interface QueueRankingDto {
  livro: string;
  tamanho_fila: number;
}

export interface TransferDto {
  livro: string;
  codigo_exemplar: string;
  origem: string;
  destino: string;
  data_ini: string;
}

export interface RecommendationDto {
  isbn: string;
  titulo: string;
  mesma_categoria?: number;
  autores_comuns?: number;
  palavras_comuns?: number;
  exemplares?: number;
}

export interface GiroRowDto {
  livro: string;
  biblioteca: string;
  consultas?: number;
  emprestimos?: number;
  exemplares?: number;
  total?: number;
  giro?: number | string;
  media_consultas?: number | string;
}

function queryString(
  values: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

export const libraryApi = {
  getLibraries: () => apiRequest<LibraryDto[]>("/bibliotecas"),

  getBooks: () => apiRequest<BookDto[]>("/bibliotecas/livros"),

  getAvailableCopies: (title: string, libraryId?: number) =>
    apiRequest<AvailableCopiesDto[]>(
      `/exemplares${queryString({
        titulo: title,
        bibNo: libraryId,
      })}`,
    ),

  getActiveCopies: (title: string) =>
    apiRequest<ActiveCopiesDto[]>(
      `/exemplares/ativos${queryString({ titulo: title })}`,
    ),

  getCopyIds: (isbn: string, libraryId?: number) =>
    apiRequest<CopyIdDto[]>(
      `/exemplares/IDs${queryString({
        isbn,
        bibNo: libraryId,
      })}`,
    ),

  getOverdueLoans: (libraryId?: number, limit = 100) =>
    apiRequest<OverdueLoanDto[]>(
      `/atrasos/atrasosPorEmprestimo${queryString({
        bibNo: libraryId,
        limite: limit,
      })}`,
    ),

  returnLoan: (copyId: string) =>
    apiRequest<boolean>("/atrasos/registrarDevolucao", {
      method: "POST",
      body: JSON.stringify({ id_exemplar: copyId }),
    }),

  getUserOverdues: (cpf: string, libraryId?: number) =>
    apiRequest<UserOverdueDto[]>(
      `/usuario/atrasos${queryString({
        cpf,
        bibNo: libraryId,
      })}`,
    ),

  getQueue: (libraryId: number) =>
    apiRequest<QueueEntryDto[]>(
      `/filaEspera/biblioteca${queryString({ bibNo: libraryId })}`,
    ),

  getQueueRanking: (libraryId?: number, limit = 5) =>
    apiRequest<QueueRankingDto[]>(
      `/filaEspera/maioresFilas${queryString({
        bibNo: libraryId,
        limite: limit,
      })}`,
    ),

  addToQueue: (libraryId: number, isbn: string, cpf: string) =>
    apiRequest<boolean>("/filaEspera/postFilaEspera", {
      method: "POST",
      body: JSON.stringify({
        bibNo: libraryId,
        isbn,
        cpf,
      }),
    }),

  removeFromQueue: (libraryId: number, isbn: string, cpf: string) =>
    apiRequest<boolean>("/filaEspera/removerFilaEspera", {
      method: "POST",
      body: JSON.stringify({
        bibNo: libraryId,
        isbn,
        cpf,
      }),
    }),

  getTransfers: (libraryId?: number) =>
    apiRequest<TransferDto[]>(
      `/biblioteca/transferencia${queryString({ bibNo: libraryId })}`,
    ),

  createTransfer: (data: {
    loanCode: string;
    copyId: string;
    originId: number;
    destinationId: number;
    expectedEnd: string;
  }) =>
    apiRequest<boolean>("/biblioteca/registrarTransferencia", {
      method: "POST",
      body: JSON.stringify({
        cod_emp: data.loanCode,
        id_exemplar: data.copyId,
        BibOrigem: data.originId,
        BibDestino: data.destinationId,
        expec_fim: data.expectedEnd,
      }),
    }),

  getUserRecommendations: (cpf: string) =>
    apiRequest<RecommendationDto[]>(
      `/recomendacoes/recomendacoesPorUsuario${queryString({ cpf })}`,
    ),

  getGiroRows: (filters: {
    library?: string;
    book?: string;
    start?: string;
    end?: string;
    type: "Ambos" | "Consultas" | "Empréstimos";
  }) => {
    const path =
      filters.type === "Consultas"
        ? "/giro/tabelaConsultas"
        : filters.type === "Empréstimos"
          ? "/giro/tabelaEmprestimo"
          : "/giro/consultasEemprestimo";

    return apiRequest<GiroRowDto[]>(
      `${path}${queryString({
        bibNome: filters.library,
        livro: filters.book,
        data_inicio: filters.start,
        data_fim: filters.end,
      })}`,
    );
  },
};
