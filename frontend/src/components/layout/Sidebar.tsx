import { HelpCircle } from "lucide-react";
import { NavLink } from "react-router";
import { toast } from "sonner";
import { CURRENT_USER } from "@/lib/constants";
import { useLibraryStore } from "@/stores/library-store";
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
  const loans = useLibraryStore((state) => state.loans);
  const links = funcionarios ? staffLinks : userLinks;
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
              {label.includes("Atrasados") && (
                <span className="ml-auto bg-[#e1ecf7] text-primary rounded px-1.5 py-0.5 text-[10px]">
                  {funcionarios
                    ? loans.length
                    : loans.filter((loan) => loan.person === CURRENT_USER)
                        .length}
                </span>
              )}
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
            <p className="sub ml-3 mt-1">3 bibliotecas integradas</p>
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
