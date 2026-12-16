import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useSearchParams,
} from "react-router-dom";
import { Vitrine } from "./polider/Vitrine";

const Sistema = lazy(() => import("./polider/Sistema"));
const PainelPublicoFila = lazy(() => import("./polider/PainelPublicoFila"));

function AcessoAnterior() {
  const [params] = useSearchParams();
  return (
    <Navigate
      to={
        params.get("area") === "plataforma"
          ? "/sistema/plataforma"
          : "/sistema/"
      }
      replace
    />
  );
}

function PaginaInicial() {
  useEffect(() => {
    document.title = "Políder | Visão e gestão para liderar melhor";
  }, []);
  return <Vitrine />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<p role="status">Carregando…</p>}>
        <Routes>
          <Route path="/" element={<PaginaInicial />} />
          <Route path="/sistema/*" element={<Sistema />} />
          <Route path="/painel/:slug" element={<PainelPublicoFila />} />
          <Route path="/operacao/*" element={<AcessoAnterior />} />
          <Route
            path="/plataforma"
            element={<Navigate to="/sistema/plataforma" replace />}
          />
          {["pessoas", "etiquetas", "agenda", "equipe"].map((aba) => (
            <Route
              key={aba}
              path={"/" + aba}
              element={<Navigate to={"/sistema/?aba=" + aba} replace />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
