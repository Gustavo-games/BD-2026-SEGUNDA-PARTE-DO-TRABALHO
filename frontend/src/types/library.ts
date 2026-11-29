export interface Book {
  id: number;
  title: string;
  author: string;
  consults: number;
  loans: number;
  total: number;
  color: string;
}
export interface Loan {
  id: number;
  book: number;
  person: string;
  library: string;
  days: number;
  code: string;
}
export interface Copy {
  id: string;
  book: number;
  library: string;
  free: boolean;
}
export interface Wait {
  id: number;
  book: number;
  person: string;
  library: string;
  date: string;
}
export interface Transfer {
  id: number;
  book: number;
  code: string;
  from: string;
  to: string;
  date: string;
}
