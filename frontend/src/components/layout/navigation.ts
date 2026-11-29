import { ArrowLeftRight, Clock, List, RefreshCw, Search, Sparkles } from 'lucide-react';
export const staffLinks = [
  ['Atrasados', '/staff/atrasados', Clock],
  ['Giro', '/staff/giro', RefreshCw],
  ['Transferência', '/staff/transferencia', ArrowLeftRight],
  ['Fila de Espera', '/staff/fila', List],
] as const;
export const userLinks = [
  ['Meus Atrasados', '/usuario/atrasados', Clock],
  ['Busca', '/usuario/busca', Search],
  ['Recomendações', '/usuario/recomendacoes', Sparkles],
] as const;
