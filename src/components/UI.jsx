import { useEffect, useRef, useId, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Search, X, Info, LoaderCircle } from "lucide-react";
import { money, converted, dateLabel } from "../lib/money";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button className={`button ${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}
export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="description">{description}</p>
      </div>
      {action}
    </div>
  );
}
export function StatCard({ label, value, detail, featured = false }) {
  return (
    <article className={`stat ${featured ? "featured" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
      {featured && <span className="stat-ring" aria-hidden="true" />}
    </article>
  );
}
export function Feedback({ children, type = "info" }) {
  return (
    <div
      className={`feedback ${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <Info size={18} />
      <span>{children}</span>
    </div>
  );
}
export function EmptyState({ title, description, children }) {
  return (
    <div className="empty">
      <Search size={32} />
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  );
}
export function SearchField({ value, onChange }) {
  return (
    <label className="search">
      <Search size={18} />
      <span className="sr-only">Buscar assinatura</span>
      <input
        type="search"
        placeholder="Buscar nome ou categoria…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Tooltip({ text }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className={`tooltip ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="tooltip-trigger"
        aria-label="Mais informações"
        aria-describedby={id}
        aria-expanded={open}
        onFocus={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <Info size={15} />
      </button>
      <span id={id} role="tooltip">
        {text}
      </span>
    </span>
  );
}
export function Loader() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" /> Carregando suas assinaturas…
    </div>
  );
}
export function ServiceIcon({ item }) {
  return (
    <span
      className="service-icon"
      style={{ background: item.color }}
      aria-hidden="true"
    >
      {item.name.slice(0, 1)}
    </span>
  );
}
export function SubscriptionCard({ item, rates, selected, onSelect }) {
  return (
    <article className={`subscription-card ${selected ? "selected" : ""}`}>
      <div className="card-top">
        <ServiceIcon item={item} />
        <span className={`badge ${item.active ? "" : "inactive"}`}>
          {item.active ? "Ativa" : "Pausada"}
        </span>
      </div>
      <div>
        <p className="category">{item.category}</p>
        <h2>
          <Link to={`/assinaturas/${item.id}`}>
            {item.name}
            <ArrowUpRight size={17} />
          </Link>
        </h2>
      </div>
      <div className="price-pair">
        <div>
          <small>Valor original</small>
          <strong>{money(item.amount, item.currency)}</strong>
          <small>{item.period === "annual" ? "por ano" : "por mês"}</small>
        </div>
        <div>
          <small>
            Em reais{" "}
            {item.currency !== "BRL" && (
              <Tooltip text="Conversão ilustrativa com cotação fictícia do arquivo de demonstração. Sem impostos." />
            )}
          </small>
          <strong>
            {item.currency !== "BRL" ? "≈ " : ""}
            {money(converted(item, rates))}
          </strong>
          <small>{item.period === "annual" ? "por ano" : "por mês"}</small>
        </div>
      </div>
      <p className="charge-date">
        {item.active ? "Próxima cobrança prevista" : "Data cadastrada"}:{" "}
        <time dateTime={item.due}>{dateLabel(item.due)}</time>
      </p>
      {onSelect ? (
        <label className="select-service">
          <input
            type="checkbox"
            aria-label={`Simular cancelamento de ${item.name}`}
            checked={selected}
            onChange={() => onSelect(item.id)}
            disabled={!item.active}
          />{" "}
          Simular cancelamento
        </label>
      ) : (
        <Link
          className="card-link"
          to={`/assinaturas/${item.id}`}
          aria-label={`Ver detalhes de ${item.name}`}
        >
          Ver detalhes <ArrowUpRight size={16} />
        </Link>
      )}
    </article>
  );
}
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  busy,
  error,
}) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby={titleId}
    >
      <div className="dialog-title">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          aria-label="Fechar confirmação"
          disabled={busy}
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      <p>{children}</p>
      {error && <Feedback type="error">{error}</Feedback>}
      <div className="actions">
        <Button variant="secondary" disabled={busy} onClick={onClose}>
          Voltar
        </Button>
        <Button variant="danger" disabled={busy} onClick={onConfirm}>
          {busy ? "Aguarde…" : "Confirmar"}
        </Button>
      </div>
    </dialog>
  );
}
