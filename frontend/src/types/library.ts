export interface Library {
  id: number;
  name: string;
}

export interface Book {
  isbn: string;
  title: string;
  category?: string;
  publisher?: string;
}

export interface OverdueLoan {
  copyId: string;
  title: string;
  person: string;
  library: string;
  expectedReturn: string;
  overdueDays: number;
}

export interface QueueEntry {
  title: string;
  person: string;
  enteredAt: string;
  isbn?: string;
  cpf?: string;
}

export interface QueueRanking {
  title: string;
  count: number;
}

export interface Transfer {
  title: string;
  copyId: string;
  origin: string;
  destination: string;
  createdAt: string;
}

export interface Recommendation {
  isbn: string;
  title: string;
  sameCategory?: number;
  commonAuthors?: number;
  commonKeywords?: number;
  availableCopies?: number;
}

export interface GiroRow {
  title: string;
  library: string;
  consultations: number;
  loans: number;
  copies: number;
  total: number;
  turnover: number;
}
