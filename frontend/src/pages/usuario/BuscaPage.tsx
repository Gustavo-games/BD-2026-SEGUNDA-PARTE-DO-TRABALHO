import { useSearchParams } from "react-router";
import { BuscarLivro } from "@/features/busca/BuscarLivro";

export function BuscaPage() {
  const [searchParams] = useSearchParams();
  const initial = searchParams.get("q") ?? "";

  return <BuscarLivro initial={initial} />;
}
