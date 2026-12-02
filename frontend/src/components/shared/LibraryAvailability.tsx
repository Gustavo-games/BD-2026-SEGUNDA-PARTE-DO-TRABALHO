import { Building2, ChevronDown, X } from "lucide-react";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

interface AvailableLibrary {
  name: string;
  count: number;
}

export function LibraryAvailability({
  libraries,
  className = "",
}: {
  libraries: AvailableLibrary[];
  className?: string;
}) {
  const available = libraries.filter((library) => library.count > 0);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<CSSProperties>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !buttonRef.current?.contains(target) &&
        !popupRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const closeOnResize = () => setOpen(false);
    const closeOnPageScroll = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && popupRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnResize);
    window.addEventListener("scroll", closeOnPageScroll, true);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnResize);
      window.removeEventListener("scroll", closeOnPageScroll, true);
    };
  }, [open]);

  const togglePopup = () => {
    if (open) {
      setOpen(false);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const width = Math.min(320, window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.right - width),
      window.innerWidth - width - 12,
    );
    const opensAbove = rect.bottom > window.innerHeight * 0.65;

    setPosition(
      opensAbove
        ? { left, width, bottom: window.innerHeight - rect.top + 8 }
        : { left, width, top: rect.bottom + 8 },
    );
    setOpen(true);
  };

  if (!available.length) return null;

  return (
    <div
      className={`w-full flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas px-3 py-2.5 ${className}`}
    >
      <span className="text-slate-700 text-xs whitespace-nowrap">
        Em <b className="text-primary">{available.length}</b>{" "}
        {available.length === 1 ? "biblioteca" : "bibliotecas"}
      </span>
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-2 text-[13px] font-semibold text-primary hover:bg-secondary-soft whitespace-nowrap transition-colors"
        aria-expanded={open}
        onClick={togglePopup}
      >
        Ver bibliotecas
        <ChevronDown
          size={16}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open &&
        createPortal(
          <div
            ref={popupRef}
            role="dialog"
            aria-label="Bibliotecas com exemplares disponíveis"
            className="fixed z-50 rounded-xl border border-line bg-white p-3 shadow-[0_14px_36px_rgba(23,72,92,0.18)]"
            style={position}
          >
            <div className="flex items-center justify-between gap-3 pb-2 border-b border-line">
              <b className="text-sm">Disponibilidade por biblioteca</b>
              <button
                type="button"
                className="text-muted hover:text-primary"
                aria-label="Fechar lista de bibliotecas"
                onClick={() => setOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto pt-1">
              {available.map((library) => (
                <div
                  key={library.name}
                  className="flex items-center gap-2 py-2.5 border-b border-slate-100 last:border-0"
                >
                  <Building2 size={15} className="text-secondary shrink-0" />
                  <span className="text-xs flex-1">{library.name}</span>
                  <span className="tag bg-primary-soft text-primary shrink-0">
                    {library.count}
                  </span>
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
