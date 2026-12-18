import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Outlet } from "react-router";
import {
  SubscriptionsProvider,
  useSubscriptions,
} from "./context/Subscriptions";
import Layout from "./components/Layout";
import { Loader, Feedback, Button, ConfirmDialog } from "./components/UI";
import Dashboard from "./pages/Dashboard";
import Subscriptions from "./pages/Subscriptions";
import Details from "./pages/Details";
import Simulator from "./pages/Simulator";
import NotFound from "./pages/NotFound";
import "./styles.css";

function Ready() {
  const { loading, error, load, reset } = useSubscriptions();
  const [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [resetError, setResetError] = useState("");
  if (loading) return <Loader />;
  if (error)
    return (
      <div className="recovery">
        <Feedback type="error">{error}</Feedback>
        <div className="actions">
          <Button onClick={load}>Tentar novamente</Button>
          <Button variant="secondary" onClick={() => setConfirm(true)}>
            Restaurar exemplos
          </Button>
        </div>
        <ConfirmDialog
          open={confirm}
          title="Substituir os dados salvos?"
          busy={busy}
          error={resetError}
          onClose={() => setConfirm(false)}
          onConfirm={async () => {
            setBusy(true);
            try {
              await reset();
              setConfirm(false);
            } catch (e) {
              setResetError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          Os dados locais serão substituídos pelos exemplos iniciais.
        </ConfirmDialog>
      </div>
    );
  return <Outlet />;
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <SubscriptionsProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route element={<Ready />}>
              <Route index element={<Dashboard />} />
              <Route path="assinaturas" element={<Subscriptions />} />
              <Route path="assinaturas/nova" element={<Details />} />
              <Route path="assinaturas/:id" element={<Details />} />
              <Route path="simulador" element={<Simulator />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </SubscriptionsProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
