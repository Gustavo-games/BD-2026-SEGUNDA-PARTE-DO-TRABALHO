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
          path="/funcionarios/atrasados"
          element={<EmprestimosEmAtrasoPage />}
        />
        <Route path="/funcionarios/giro" element={<GiroPage />} />
        <Route
          path="/funcionarios/transferencia"
          element={<TransferenciasPage />}
        />
        <Route path="/funcionarios/fila" element={<ListaDeEsperaPage />} />
        <Route path="/usuario/atrasados" element={<MeusAtrasosPage />} />
        <Route path="/usuario/busca" element={<BuscaPage />} />
        <Route path="/usuario/recomendacoes" element={<RecomendacoesPage />} />
        <Route
          path="*"
          element={<Navigate to="/funcionarios/atrasados" replace />}
        />
      </Route>
    </Routes>
  );
}
