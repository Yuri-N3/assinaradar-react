import { useState } from "react";
import { useLocation } from "react-router";
import { useSubscriptions } from "../context/Subscriptions";
import {
  PageHeader,
  StatCard,
  SubscriptionCard,
  SearchField,
  Button,
  EmptyState,
  Feedback,
  Tooltip,
} from "../components/UI";
import { money, totals, savings } from "../lib/money";
import { matchesSearch } from "../lib/search";

export default function Simulator() {
  const { items, quotes } = useSubscriptions();
  const location = useLocation();
  const [selected, setSelected] = useState(
    location.state?.selectedId ? [location.state.selectedId] : [],
  );
  const [query, setQuery] = useState(""),
    [months, setMonths] = useState(12);
  const active = items.filter((item) => item.active),
    valid = selected.filter((id) => active.some((i) => i.id === id));
  const saved = savings(items, valid, quotes.rates),
    total = totals(items, quotes.rates);
  const filtered = active.filter((i) => matchesSearch(i, query));
  const hidden = active.filter(
    (item) => valid.includes(item.id) && !filtered.includes(item),
  );
  function toggle(id) {
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }
  return (
    <>
      <PageHeader
        eyebrow="ESCOLHAS QUE FAZEM DIFERENÇA"
        title="E se você cancelasse?"
        description="Selecione os serviços abaixo. Veja a economia mudar na hora, sem alterar seus cadastros."
      />
      <section className="stats" aria-live="polite">
        <StatCard
          featured
          label="Economia por mês"
          value={money(saved.month)}
          detail={valid.length === 1 ? "1 assinatura selecionada" : `${valid.length} assinaturas selecionadas`}
        />
        <StatCard
          label="Economia por ano"
          value={money(saved.year)}
          detail="Mantendo os valores de demonstração"
        />
        <StatCard
          label="Novo custo mensal"
          value={money(total.month - saved.month)}
          detail="Após retirar os serviços selecionados"
        />
      </section>
      <div className="panel projection">
        <div className="section-heading">
          <h2>
            Mais espaço nos próximos meses{" "}
            <Tooltip text="Estimativa linear. Planos anuais são rateados; o resultado não representa reembolso ou datas reais de cobrança." />
          </h2>
          <label>
            Período
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              {[3, 6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n} meses
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="projection-total" aria-live="polite">
          {money(saved.month * months)}
          <span> de economia estimada em {months} meses</span>
        </div>
        <div
          className="bars"
          aria-label={`Economia acumulada em ${months} meses`}
          role="img"
        >
          {Array.from({ length: months }, (_, i) => (
            <div
              key={i}
              className="bar"
              title={`Mês ${i + 1}: ${money(saved.month * (i + 1))}`}
            >
              <span
                style={{
                  height: saved.month ? `${((i + 1) / months) * 100}%` : "2%",
                }}
              />
              <small>{i + 1}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="section-heading">
        <h2>O que deixaria de fazer parte?</h2>
        <Button
          variant="ghost"
          disabled={!valid.length}
          onClick={() => setSelected([])}
        >
          Limpar seleção
        </Button>
      </div>
      <SearchField value={query} onChange={setQuery} />
      {hidden.length > 0 && (
        <Feedback>
          A economia também inclui planos fora da busca:{" "}
          {hidden.map((item) => item.name).join(", ")}.
        </Feedback>
      )}
      {query && (
        <Button variant="ghost" onClick={() => setQuery("")}>
          Limpar busca
        </Button>
      )}
      <div className="cards simulator-cards">
        {filtered.map((item) => (
          <SubscriptionCard
            key={item.id}
            item={item}
            rates={quotes.rates}
            selected={valid.includes(item.id)}
            onSelect={toggle}
          />
        ))}
      </div>
      {!filtered.length && (
        <EmptyState
          title="Nenhum serviço ativo encontrado"
          description="Ajuste a busca ou cadastre uma assinatura ativa."
        />
      )}
      <Feedback>
        Esta é apenas uma simulação. Nenhum contrato será cancelado e nenhum
        cadastro será alterado.
      </Feedback>
    </>
  );
}
