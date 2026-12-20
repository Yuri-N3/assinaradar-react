import { useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation, useMatch } from "react-router";
import {
  Radar,
  LayoutDashboard,
  Layers,
  SlidersHorizontal,
  ArrowUpRight,
} from "lucide-react";
import { useSubscriptions } from "../context/Subscriptions";
import { Feedback } from "./UI";

export default function Layout() {
  const location = useLocation();
  const { notice, items, loading, error } = useSubscriptions();
  const main = useRef(null);
  const simulator = useMatch("/simulador");
  const list = useMatch("/assinaturas");
  const create = useMatch("/assinaturas/nova");
  const detail = useMatch("/assinaturas/:id");
  let title = "Página não encontrada";
  if (location.pathname === "/") title = "Visão geral";
  else if (simulator) title = "Simulador";
  else if (create) title = "Nova assinatura";
  else if (list) title = "Assinaturas";
  else if (detail) {
    const item = items.find((row) => row.id === detail.params.id);
    if (loading || error) title = "Assinaturas";
    else if (item) title = item.name;
  }
  useEffect(() => {
    document.title = `${title} · AssinaRadar`;
  }, [title]);
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus();
  }, [location.pathname]);
  return (
    <>
      <a className="skip" href="#conteudo">
        Pular para o conteúdo
      </a>
      <aside>
        <NavLink to="/" className="brand">
          <Radar size={30} />
          <span>
            Assina<strong>Radar</strong>
          </span>
        </NavLink>
        <p className="nav-label">SEU ESPAÇO PESSOAL</p>
        <nav aria-label="Navegação principal">
          <NavLink to="/" end>
            <LayoutDashboard size={19} />
            Visão geral
          </NavLink>
          <NavLink to="/assinaturas">
            <Layers size={19} />
            Assinaturas
          </NavLink>
          <NavLink to="/simulador">
            <SlidersHorizontal size={19} />
            Simular economia
          </NavLink>
        </nav>
        <div className="sidebar-note">
          <span className="live-dot" /> Mais clareza, menos excessos.
          <p>
            Pequenas escolhas.
            <br />
            Mais espaço no orçamento.
          </p>
          <ArrowUpRight size={24} />
        </div>
      </aside>
      <main id="conteudo" ref={main} tabIndex={-1}>
        <header className="topbar">
          <span>Seu dinheiro, com mais intenção.</span>
          <span className="demo-badge">Ambiente de demonstração</span>
        </header>
        {notice && <Feedback type="success">{notice}</Feedback>}
        <Outlet />
        <footer>
          AssinaRadar <span>•</span> Um olhar atento aos seus gastos.
          <p>
            Dados e cotações fictícios. Alterações ficam apenas neste navegador.
          </p>
        </footer>
      </main>
    </>
  );
}
