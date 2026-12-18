import { Link } from "react-router";
import { PageHeader, EmptyState } from "../components/UI";
export default function NotFound() {
  return (
    <>
      <PageHeader
        eyebrow="FORA DO RADAR"
        title="404. Este caminho não existe."
        description="O endereço pode ter mudado ou a assinatura já foi removida."
      />
      <EmptyState
        title="Vamos voltar ao que importa?"
        description="Sua carteira continua a um clique de distância."
      >
        <Link className="button primary" to="/assinaturas">
          Ver minhas assinaturas
        </Link>
      </EmptyState>
    </>
  );
}
