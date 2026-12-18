import { Link } from "react-router";
import { ArrowRight, Plus } from "lucide-react";
import { useSubscriptions } from "../context/Subscriptions";
import {
  PageHeader,
  StatCard,
  SubscriptionCard,
  EmptyState,
  Tooltip,
} from "../components/UI";
import { money, monthly, totals } from "../lib/money";

export default function Dashboard() {
  const { items, quotes } = useSubscriptions();
  const total = totals(items, quotes.rates);
  const groups = Object.entries(
    items
      .filter((i) => i.active)
      .reduce(
        (all, item) => ({
          ...all,
          [item.category]:
            (all[item.category] || 0) + monthly(item, quotes.rates),
        }),
        {},
      ),
  ).sort((a, b) => b[1] - a[1]);
  return (
    <>
      <PageHeader
        eyebrow="UM NOVO OLHAR PARA SUA ROTINA"
        title={
          <>
            Suas assinaturas.
            <br />
            <em>Tudo sob controle.</em>
          </>
        }
        description="Enxergue seus gastos, encontre oportunidades e escolha o que fica."
        action={
          <Link className="button primary" to="/assinaturas/nova">
            <Plus size={17} /> Nova assinatura
          </Link>
        }
      />
      <section className="stats">
        <StatCard
          featured
          label="Custo mensal equivalente"
          value={money(total.month)}
          detail="Assinaturas ativas, convertidas em reais"
        />
        <StatCard
          label="Projeção anual"
          value={money(total.year)}
          detail="12 meses aos valores atuais"
        />
        <StatCard
          label="Serviços ativos"
          value={String(total.count).padStart(2, "0")}
          detail={`${items.filter((i) => !i.active).length} assinatura(s) pausada(s)`}
        />
      </section>
      <section className="insights">
        <article className="panel">
          <div className="section-heading">
            <h2>Para onde vai seu dinheiro</h2>
            <Tooltip text="Planos anuais são divididos por 12 para comparar os custos mensais." />
          </div>
          {groups.length ? (
            groups.map(([name, value], i) => (
              <div className="category-row" key={name}>
                <div>
                  <span>
                    <i
                      style={{
                        background: [
                          "#285c48",
                          "#7e9c66",
                          "#b5be91",
                          "#c8ae82",
                        ][i % 4],
                      }}
                    />
                    {name}
                  </span>
                  <strong>{money(value)}</strong>
                </div>
                <div className="track">
                  <span style={{ width: `${(value / total.month) * 100}%` }} />
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              title="Seu mapa começa aqui"
              description="Adicione uma assinatura ativa para ver a distribuição."
            />
          )}
        </article>
        <article className="savings-panel">
          <span className="eyebrow">MENOS GASTOS, MAIS POSSIBILIDADES</span>
          <h2>
            E se você
            <br />
            cancelasse?
          </h2>
          <p>
            Descubra o que pequenas mudanças podem fazer pelo seu orçamento.
          </p>
          <Link to="/simulador" className="button dark">
            Simular minha economia <ArrowRight size={18} />
          </Link>
          <span className="orbit" aria-hidden="true" />
        </article>
      </section>
      <div className="section-heading">
        <div>
          <p className="eyebrow">SEUS SERVIÇOS</p>
          <h2>Um resumo da sua carteira</h2>
        </div>
        <Link to="/assinaturas" className="text-link">
          Ver todas <ArrowRight size={16} />
        </Link>
      </div>
      <div className="cards">
        {items.slice(0, 3).map((item) => (
          <SubscriptionCard key={item.id} item={item} rates={quotes.rates} />
        ))}
      </div>
      {!items.length && (
        <EmptyState
          title="Sua carteira está vazia"
          description="Cadastre um serviço para começar."
        />
      )}
    </>
  );
}
