import { Navigate, Route, Routes } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { EmprestimosEmAtrasoPage } from "@/pages/funcionario/EmprestimosEmAtrasoPage";
import { TransferenciasPage } from "@/pages/funcionario/TransferenciasPage";
import { GiroPage } from "@/pages/funcionario/GiroPage";
import { ListaDeEsperaPage } from "@/pages/funcionario/ListaDeEsperaPage";
import { MeusAtrasosPage } from "@/pages/usuario/MeusAtrasosPage";
import { RecomendacoesPage } from "@/pages/usuario/RecomendacoesPage";
import { BuscaPage } from "@/pages/usuario/BuscaPage";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/funcionario/atrasados"
          element={<EmprestimosEmAtrasoPage />}
        />
        <Route path="/funcionario/giro" element={<GiroPage />} />
        <Route
          path="/funcionario/transferencia"
          element={<TransferenciasPage />}
        />
        <Route path="/funcionario/fila" element={<ListaDeEsperaPage />} />
        <Route path="/usuario/atrasados" element={<MeusAtrasosPage />} />
        <Route path="/usuario/busca" element={<BuscaPage />} />
        <Route path="/usuario/recomendacoes" element={<RecomendacoesPage />} />
        <Route
          path="*"
          element={<Navigate to="/funcionario/atrasados" replace />}
        />
      </Route>
    </Routes>
  );
}
