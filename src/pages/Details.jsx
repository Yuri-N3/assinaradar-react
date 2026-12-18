import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useSubscriptions } from "../context/Subscriptions";
import {
  PageHeader,
  Button,
  Feedback,
  ConfirmDialog,
  StatCard,
  ServiceIcon,
} from "../components/UI";
import { money, converted, monthly } from "../lib/money";
import NotFound from "./NotFound";

export default function Details() {
  const { id } = useParams();
  const { items } = useSubscriptions();
  const item = id ? items.find((row) => row.id === id) : null;
  if (id && !item) return <NotFound />;
  return <Editor key={id || "new"} item={item} />;
}
function Editor({ item }) {
  const { quotes, save, remove } = useSubscriptions();
  const navigate = useNavigate();
  const [values, setValues] = useState(
    item || {
      name: "",
      category: "Entretenimento",
      amount: "",
      currency: "BRL",
      period: "monthly",
      due: new Date().toLocaleDateString("en-CA"),
      active: true,
      note: "",
    },
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [deleting, setDeleting] = useState(false);
  const sample = { ...values, amount: Number(values.amount) || 0 };
  const change = (e) =>
    setValues((current) => ({ ...current, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await save({ ...values, amount: Number(values.amount) });
      navigate("/assinaturas");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function erase() {
    setBusy(true);
    setError("");
    try {
      await remove(item.id);
      navigate("/assinaturas");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link to="/assinaturas" className="text-link back">
        <ArrowLeft size={16} /> Voltar às assinaturas
      </Link>
      <PageHeader
        eyebrow={item ? "CADA DETALHE CONTA" : "UM NOVO SERVIÇO NO RADAR"}
        title={item ? item.name : "Nova assinatura"}
        description={
          item
            ? "Revise seu plano e mantenha sua carteira organizada."
            : "Conte um pouco sobre o serviço que faz parte da sua rotina."
        }
      />
      <div className="detail-grid">
        <form className="panel editor" onSubmit={submit}>
          <h2>{item ? "Dados da assinatura" : "Vamos organizar seu plano"}</h2>
          {error && !deleting && <Feedback type="error">{error}</Feedback>}
          <div className="form-fields">
            <label>
              Nome do serviço
              <input
                name="name"
                maxLength={100}
                required
                value={values.name}
                onChange={change}
                placeholder="Ex.: Spotify"
              />
            </label>
            <label>
              Categoria
              <select name="category" value={values.category} onChange={change}>
                {[
                  "Entretenimento",
                  "Produtividade",
                  "Armazenamento",
                  "Educação",
                  "Saúde",
                  "Outros",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="form-row">
              <label>
                Valor contratado
                <input
                  name="amount"
                  type="number"
                  required
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  value={values.amount}
                  onChange={change}
                  placeholder="0,00"
                />
              </label>
              <label>
                Moeda
                <select
                  name="currency"
                  value={values.currency}
                  onChange={change}
                >
                  {["BRL", "USD", "EUR", "GBP"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                Periodicidade
                <select name="period" value={values.period} onChange={change}>
                  <option value="monthly">Mensal</option>
                  <option value="annual">Anual</option>
                </select>
              </label>
              <label>
                Próxima cobrança
                <input
                  name="due"
                  type="date"
                  required
                  value={values.due}
                  onChange={change}
                />
              </label>
            </div>
            <label>
              Situação
              <select
                value={String(values.active)}
                onChange={(e) =>
                  setValues({ ...values, active: e.target.value === "true" })
                }
              >
                <option value="true">Ativa</option>
                <option value="false">Pausada</option>
              </select>
            </label>
            <label>
              Anotações <span className="optional">opcional</span>
              <textarea
                name="note"
                maxLength={500}
                rows={3}
                value={values.note}
                onChange={change}
                placeholder="O que vale lembrar sobre este plano?"
              />
            </label>
          </div>
          <div className="actions">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => navigate("/assinaturas")}
            >
              Voltar
            </Button>
            <Button disabled={busy} type="submit">
              {busy ? "Salvando…" : "Salvar assinatura"}
            </Button>
          </div>
        </form>
        <div className="detail-aside">
          <article className="panel live-preview">
            <p className="eyebrow">PRÉVIA DO SEU PLANO</p>
            <ServiceIcon
              item={{
                ...sample,
                name: sample.name || "?",
                color: item?.color || "#426e5b",
              }}
            />
            <h2>{values.name || "Seu novo serviço"}</h2>
            <div className="price-pair">
              <div>
                <small>Valor original</small>
                <strong>{money(sample.amount, values.currency)}</strong>
              </div>
              <div>
                <small>Prévia em reais</small>
                <strong>≈ {money(converted(sample, quotes.rates))}</strong>
              </div>
            </div>
            <p className="muted">
              {values.period === "annual"
                ? "Valor contratado por ano."
                : "Valor contratado por mês."}
            </p>
          </article>
          <StatCard
            label="Equivalente mensal"
            value={money(monthly(sample, quotes.rates))}
            detail={
              values.period === "annual"
                ? "Plano anual dividido por 12"
                : "Valor mensal convertido em reais"
            }
          />
          <Feedback>
            Conversão fictícia para demonstração. Não inclui taxas, impostos ou
            reajustes.
          </Feedback>
          {item && (
            <>
              <Button
                variant="secondary"
                disabled={!item.active}
                onClick={() =>
                  navigate("/simulador", { state: { selectedId: item.id } })
                }
              >
                Simular cancelamento deste plano
              </Button>
              <Button
                variant="ghost danger-text"
                onClick={() => {
                  setError("");
                  setDeleting(true);
                }}
              >
                <Trash2 size={16} /> Excluir assinatura
              </Button>
            </>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={erase}
        busy={busy}
        error={error}
        title="Excluir esta assinatura?"
      >
        O cadastro de {item?.name} será removido deste navegador. Isso não
        cancela o contrato com o fornecedor.
      </ConfirmDialog>
    </>
  );
}
