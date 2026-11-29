import {
  ArrowLeftRight,
  Clock,
  List,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
export const staffLinks = [
  ["Atrasados", "/funcionarios/atrasados", Clock],
  ["Giro", "/funcionarios/giro", RefreshCw],
  ["Transferência", "/funcionarios/transferencia", ArrowLeftRight],
  ["Fila de Espera", "/funcionarios/fila", List],
] as const;
export const userLinks = [
  ["Meus Atrasados", "/usuario/atrasados", Clock],
  ["Busca", "/usuario/busca", Search],
  ["Recomendações", "/usuario/recomendacoes", Sparkles],
] as const;
