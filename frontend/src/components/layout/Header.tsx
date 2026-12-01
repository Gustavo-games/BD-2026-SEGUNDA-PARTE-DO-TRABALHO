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
  return (
    <header className="h-[53px] bg-white border border-line rounded-xl shadow-[0_8px_24px_rgba(23,72,92,0.08)] flex items-center fixed top-3 inset-x-3 z-30 px-3 gap-3">
      <div className="flex items-center gap-3 lg:w-[310px] shrink-0">
        <button
          className="md:hidden text-primary"
          aria-label="Menu"
          onClick={onMenu}
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <div className="bg-primary rounded-md p-2 text-white shrink-0">
            <BookOpen size={19} />
          </div>
          <div className="text-primary hidden sm:block">
            <div className="font-bold text-base leading-none">biblioteca</div>
            <div className="text-[7px] tracking-wide mt-1 whitespace-nowrap">
              SISTEMA DE GESTÃO
            </div>
          </div>
        </div>
        <span className="hidden xl:block border-l border-line pl-3 ml-auto text-sm whitespace-nowrap">
          Rede de Bibliotecas
        </span>
      </div>
      <div className="ml-auto flex gap-2 sm:gap-4 items-center">
        <div className="flex bg-secondary-soft p-1 rounded-md">
          <button
            className={`flex gap-2 items-center px-3 py-2 rounded text-sm ${funcionarios ? "bg-white shadow-sm text-primary font-semibold" : "text-muted"}`}
            onClick={() => navigate("/funcionarios/atrasados")}
          >
            <Building2 size={17} />
            <span className="hidden md:block">Visão Staff</span>
          </button>
          <button
            className={`flex gap-2 items-center px-3 py-2 rounded text-sm ${!funcionarios ? "bg-white shadow-sm text-primary font-semibold" : "text-muted"}`}
            onClick={() => navigate("/usuario/atrasados")}
          >
            <UserRound size={17} />
            <span className="hidden md:block">Visão Usuário</span>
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
            <Bell size={20} />
          </button>
          {notice && (
            <div className="absolute right-0 top-10 w-64 panel p-4 shadow-lg">
              <b>Notificações</b>
              <p className="sub mt-2">Nenhuma notificação nova.</p>
            </div>
          )}
        </div>
        <div className="relative border-l border-line pl-2 sm:pl-3">
          <button
            className="flex items-center gap-3"
            onClick={() => {
              setProfile(!profile);
              setNotice(false);
            }}
          >
            <div className="text-left hidden sm:block">
              <b className="text-sm">
                {funcionarios ? "Bibliotecária" : "Estudante"}
              </b>
            </div>
            <ChevronDown size={16} />
          </button>
          {profile && (
            <div className="absolute right-0 top-10 w-48 panel p-3 shadow-lg">
              <p className="sub">Dados sincronizados com o servidor.</p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
