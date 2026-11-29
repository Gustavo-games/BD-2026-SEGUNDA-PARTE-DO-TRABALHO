import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
export function AppLayout() {
  const { pathname } = useLocation();
  const funcionarios = !pathname.startsWith("/usuario");
  const [menu, setMenu] = useState(false);
  return (
    <div className="min-h-screen">
      <Header
        funcionarios={funcionarios}
        onMenu={() => setMenu((value) => !value)}
      />
      <Sidebar
        funcionarios={funcionarios}
        open={menu}
        onClose={() => setMenu(false)}
      />
      <main className="pt-[65px] md:ml-[195px]">
        <div className="p-4 md:p-7 lg:p-8 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
