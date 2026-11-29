import {
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  Menu,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useLibraryStore } from "@/stores/library-store";

export function Header({
  funcionarios,
  onMenu,
}: {
  funcionarios: boolean;
  onMenu: () => void;
}) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(false);
  const [notice, setNotice] = useState(false);
  const alerts = useLibraryStore((state) => state.alerts);
  const reset = useLibraryStore((state) => state.reset);
  return (
    <header className="h-[65px] bg-white border-b border-line flex items-center fixed top-0 inset-x-0 z-30 px-5 gap-5">
      <button className="md:hidden" aria-label="Menu" onClick={onMenu}>
        <Menu />
      </button>
      <div className="flex items-center gap-2 md:w-[174px] shrink-0">
        <div className="bg-primary rounded-md p-2 text-white">
          <BookOpen size={20} />
        </div>
        <div className="text-primary">
          <div className="font-bold text-lg leading-none">biblioteca</div>
          <div className="text-[7px] tracking-wide mt-1">SISTEMA DE GESTÃO</div>
        </div>
      </div>
      <span className="hidden lg:block border-l border-line pl-6 text-xs">
        Rede de Bibliotecas
      </span>
      <div className="ml-auto flex gap-2 md:gap-5 items-center">
        <div className="flex bg-[#eef2f5] p-1 rounded-md">
          <button
            className={`flex gap-2 items-center px-3 py-2 rounded text-xs ${funcionarios ? "bg-white shadow-sm text-primary font-semibold" : "text-muted"}`}
            onClick={() => navigate("/funcionarios/atrasados")}
          >
            <Building2 size={15} />
            <span className="hidden sm:block">Visão Staff</span>
          </button>
          <button
            className={`flex gap-2 items-center px-3 py-2 rounded text-xs ${!funcionarios ? "bg-white shadow-sm text-primary font-semibold" : "text-muted"}`}
            onClick={() => navigate("/usuario/atrasados")}
          >
            <UserRound size={15} />
            <span className="hidden sm:block">Visão Usuário</span>
          </button>
        </div>
        <div className="relative">
          <button
            className="text-muted p-1"
            aria-label="Notificações"
            onClick={() => {
              setNotice(!notice);
              setProfile(false);
            }}
          >
            <Bell size={19} />
          </button>
          {notice && (
            <div className="absolute right-0 top-10 w-64 panel p-4 shadow-lg">
              <b>Notificações</b>
              <p className="sub mt-2">
                {alerts.length
                  ? `${alerts.length} avisos de disponibilidade registrados localmente.`
                  : "Nenhuma notificação nova."}
              </p>
            </div>
          )}
        </div>
        <div className="relative border-l border-line pl-3">
          <button
            className="flex items-center gap-3"
            onClick={() => {
              setProfile(!profile);
              setNotice(false);
            }}
          >
            <div className="text-left hidden sm:block">
              <b className="text-xs">
                {funcionarios ? "Marina Costa" : "Sofia Almeida"}
              </b>
              <p className="sub">
                {funcionarios ? "Bibliotecária" : "Estudante"}
              </p>
            </div>
            <ChevronDown size={14} />
          </button>
          {profile && (
            <div className="absolute right-0 top-10 w-48 panel p-3 shadow-lg">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  if (confirm("Restaurar todos os dados de demonstração?")) {
                    reset();
                    toast.success("Dados restaurados");
                    setProfile(false);
                  }
                }}
              >
                Restaurar dados
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
