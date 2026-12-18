import { useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { useSubscriptions } from "../context/Subscriptions";
import {
  PageHeader,
  SearchField,
  SubscriptionCard,
  EmptyState,
  Button,
  ConfirmDialog,
  Feedback,
} from "../components/UI";

export default function Subscriptions() {
  const { items, quotes, reset } = useSubscriptions();
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState("all"),
    [sort, setSort] = useState("name");
  const [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const filtered = items
    .filter(
      (item) =>
        (item.name + " " + item.category)
          .toLocaleLowerCase("pt-BR")
          .includes(query.toLocaleLowerCase("pt-BR")) &&
        (status === "all" || item.active === (status === "active")),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : a.due.localeCompare(b.due),
    );
  async function restore() {
    setBusy(true);
    setError("");
    try {
      await reset();
      setConfirm(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow="SUA CARTEIRA"
        title="Cada serviço no seu lugar."
        description="Organize seus planos e acompanhe o que faz parte da sua rotina."
        action={
          <Link className="button primary" to="/assinaturas/nova">
            <Plus size={17} /> Nova assinatura
          </Link>
        }
      />
      <div className="filters">
        <SearchField value={query} onChange={setQuery} />
        <label>
          <span className="sr-only">Situação</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Todas as situações</option>
            <option value="active">Ativas</option>
            <option value="inactive">Pausadas</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Ordenação</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">Nome do serviço</option>
            <option value="date">Próxima cobrança</option>
          </select>
        </label>
      </div>
      <p className="result-count">
        {filtered.length} de {items.length} assinaturas
      </p>
      <div className="cards">
        {filtered.map((item) => (
          <SubscriptionCard key={item.id} item={item} rates={quotes.rates} />
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title="Nenhuma assinatura encontrada"
          description="Tente outra busca ou cadastre um novo serviço."
        >
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setStatus("all");
            }}
          >
            Limpar filtros
          </Button>
        </EmptyState>
      )}
      <div className="bottom-note">
        <Feedback>
          Cotações ilustrativas de {quotes.date.split("-").reverse().join("/")}.
          A prévia em reais mantém o período contratado.
        </Feedback>
        <Button variant="ghost" onClick={() => setConfirm(true)}>
          Restaurar exemplos
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={restore}
        busy={busy}
        error={error}
        title="Restaurar dados de exemplo?"
      >
        Os cadastros deste navegador serão substituídos pelos exemplos iniciais.
      </ConfirmDialog>
    </>
  );
}
