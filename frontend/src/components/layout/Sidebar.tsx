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
        className={`fixed top-[78px] bottom-3 left-3 w-[220px] z-20 flex flex-col gap-3 pointer-events-none ${open ? "translate-x-0" : "-translate-x-[calc(100%+12px)]"} md:translate-x-0 transition-transform duration-200`}
      >
        <div className="bg-white border border-line rounded-xl p-3 shadow-[0_8px_24px_rgba(23,72,92,0.08)] pointer-events-auto">
          <div className="sub text-xs uppercase tracking-wide px-3 pt-2 mb-3">
            {funcionarios ? "Circulação" : "Minha biblioteca"}
          </div>
          <nav className="space-y-1">
            {links.map(([label, path, Icon]) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex gap-3 items-center px-3 py-3 rounded-lg text-sm transition-colors ${isActive ? "bg-primary-soft text-primary font-semibold" : "text-muted hover:bg-secondary-soft hover:text-primary"}`
                }
              >
                <Icon size={19} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mt-auto bg-white border border-line rounded-xl p-3 shadow-[0_8px_24px_rgba(23,72,92,0.08)] pointer-events-auto">
          <button
            className="w-full py-3 flex items-center gap-3 text-muted hover:text-primary hover:bg-secondary-soft rounded-lg text-sm px-2 transition-colors"
            onClick={() =>
              toast.info("Demonstração local do sistema de bibliotecas")
            }
          >
            <HelpCircle size={18} />
            Central de ajuda
          </button>
          <div className="bg-canvas rounded-lg p-3 mt-1 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
              Rede conectada
            </div>
            <p className="sub ml-3 mt-1">
              {loading || libraryCount === undefined
                ? <LoadingIndicator label="Carregando bibliotecas" size={15} />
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
