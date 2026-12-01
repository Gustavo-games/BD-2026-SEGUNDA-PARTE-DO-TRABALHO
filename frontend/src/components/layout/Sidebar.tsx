import { useCallback } from "react";
import { HelpCircle } from "lucide-react";
import { NavLink } from "react-router";
import { toast } from "sonner";
import { libraryApi } from "@/api/library-api";
import { LoadingIndicator } from "@/components/shared/LoadingIndicator";
import { useApi } from "@/hooks/use-api";
import { staffLinks, userLinks } from "./navigation";

export function Sidebar({
  funcionarios,
  open,
  onClose,
}: {
  funcionarios: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const links = funcionarios ? staffLinks : userLinks;
  const loadLibraries = useCallback(() => libraryApi.getLibraries(), []);
  const { data: libraries, loading } = useApi(loadLibraries);
  const libraryCount = libraries?.length;

  return (
    <>
      <aside
        className={`fixed top-[65px] bottom-0 left-0 w-[195px] bg-white border-r border-line z-20 flex flex-col p-3 ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 transition-transform`}
      >
        <div className="sub text-[10px] uppercase px-3 mt-5 mb-4">
          {funcionarios ? "Circulação" : "Minha biblioteca"}
        </div>
        <nav className="space-y-2">
          {links.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex gap-3 items-center px-3 py-3 rounded-md text-xs ${isActive ? "bg-[#eaf1f9] text-primary font-semibold" : "text-muted hover:bg-slate-50"}`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <button
            className="border-t border-line w-full py-5 flex items-center gap-3 text-muted text-xs px-3"
            onClick={() =>
              toast.info("Demonstração local do sistema de bibliotecas")
            }
          >
            <HelpCircle size={16} />
            Central de ajuda
          </button>
          <div className="bg-canvas rounded-md p-3 mb-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
              Rede conectada
            </div>
            <p className="sub ml-3 mt-1">
              {loading || libraryCount === undefined
                ? <LoadingIndicator label="Carregando bibliotecas" size={13} />
                : `${libraryCount} ${libraryCount === 1 ? "biblioteca integrada" : "bibliotecas integradas"}`}
            </p>
          </div>
        </div>
      </aside>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/20 z-10 md:hidden"
        />
      )}
    </>
  );
}
