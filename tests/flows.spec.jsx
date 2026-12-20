import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { it, expect, vi } from "vitest";
import App from "../src/App";
const key = "assinaradar-mvp3-v1";
it("busca por categoria sem acento e mostra a data cadastrada", async () => {
  mount("/assinaturas");
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  await userEvent.type(screen.getByRole("searchbox"), "educacao");
  expect(
    screen.getByRole("link", { name: "Duolingo", exact: true }),
  ).toBeInTheDocument();
  expect(screen.getByText("20/03/2027")).toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "Spotify", exact: true }),
  ).not.toBeInTheDocument();
});
function mount(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
it("mostra carregamento, resumo e navegação real", async () => {
  mount();
  expect(screen.getByRole("status")).toHaveTextContent("Carregando");
  await screen.findByRole("heading", {
    name: "Suas assinaturas. Tudo sob controle.",
  });
  expect(screen.getByText("R$ 148,69")).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("link", { name: "Assinaturas", exact: true }),
  );
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  expect(document.title).toBe("Assinaturas · AssinaRadar");
});
it("busca, filtra planos pausados e mostra resultado vazio", async () => {
  mount("/assinaturas");
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Situação" }),
    "inactive",
  );
  expect(
    screen.getByRole("link", { name: "Canva", exact: true }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("link", { name: "Spotify", exact: true }),
  ).not.toBeInTheDocument();
  await userEvent.type(screen.getByRole("searchbox"), "impossivel");
  expect(
    screen.getByRole("heading", { name: "Nenhuma assinatura encontrada" }),
  ).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
  expect(
    screen.getByRole("link", { name: "Spotify", exact: true }),
  ).toBeInTheDocument();
});
it("simula planos mensal e anual, mantém seleção ao buscar e permite limpar", async () => {
  mount("/simulador");
  await screen.findByRole("heading", { name: "E se você cancelasse?" });
  expect(
    screen.queryByRole("checkbox", { name: "Simular cancelamento de Canva" }),
  ).not.toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("checkbox", { name: "Simular cancelamento de Spotify" }),
  );
  await userEvent.click(
    screen.getByRole("checkbox", { name: "Simular cancelamento de Duolingo" }),
  );
  expect(screen.getAllByRole("article")[0]).toHaveTextContent("R$ 41,89");
  await userEvent.selectOptions(
    screen.getByRole("combobox", { name: "Período" }),
    "6",
  );
  expect(screen.getByText("R$ 251,35")).toBeInTheDocument();
  await userEvent.type(screen.getByRole("searchbox"), "Notion");
  expect(screen.getAllByRole("article")[0]).toHaveTextContent(
    "2 assinaturas selecionadas",
  );
  expect(screen.getByText(/planos fora da busca/)).toHaveTextContent(/Spotify.*Duolingo/);
  await userEvent.click(screen.getByRole("button", { name: "Limpar busca" }));
  expect(screen.queryByText(/planos fora da busca/)).not.toBeInTheDocument();
  expect(screen.getAllByRole("checkbox", { checked: true })).toHaveLength(2);
  expect(screen.getByText("R$ 251,35")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Limpar seleção" }));
  expect(screen.getAllByRole("article")[0]).toHaveTextContent("R$ 0,00");
  expect(localStorage.getItem(key)).toBeNull();
});
it("cria, edita e exclui após confirmação com persistência", async () => {
  const user = userEvent.setup();
  mount("/assinaturas/nova");
  await screen.findByRole("heading", { name: "Nova assinatura" });
  await user.type(
    screen.getByRole("textbox", { name: "Nome do serviço" }),
    "Teste fluxo",
  );
  await user.type(
    screen.getByRole("spinbutton", { name: "Valor contratado" }),
    "10",
  );
  await user.selectOptions(
    screen.getByRole("combobox", { name: "Moeda" }),
    "USD",
  );
  expect(screen.getByText("≈ R$ 52,00")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Salvar assinatura" }));
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  await user.click(
    screen.getByRole("link", { name: "Teste fluxo", exact: true }),
  );
  const amount = screen.getByRole("spinbutton", { name: "Valor contratado" });
  await user.clear(amount);
  await user.type(amount, "12");
  await user.click(screen.getByRole("button", { name: "Salvar assinatura" }));
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  expect(
    JSON.parse(localStorage.getItem(key)).find((x) => x.name === "Teste fluxo")
      .amount,
  ).toBe(12);
  await user.click(
    screen.getByRole("link", { name: "Teste fluxo", exact: true }),
  );
  await user.click(screen.getByRole("button", { name: "Excluir assinatura" }));
  const dialog = screen.getByRole("dialog");
  await user.click(within(dialog).getByRole("button", { name: "Voltar" }));
  expect(
    JSON.parse(localStorage.getItem(key)).some((x) => x.name === "Teste fluxo"),
  ).toBe(true);
  await user.click(screen.getByRole("button", { name: "Excluir assinatura" }));
  await user.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "Confirmar",
    }),
  );
  await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
  expect(
    screen.queryByRole("link", { name: "Teste fluxo", exact: true }),
  ).not.toBeInTheDocument();
});
it("useParams abre detalhes e useNavigate envia plano ao simulador", async () => {
  mount("/assinaturas/4");
  await screen.findByRole("heading", { name: "Notion", level: 1 });
  await userEvent.click(
    screen.getByRole("button", { name: "Simular cancelamento deste plano" }),
  );
  expect(
    screen.getByRole("checkbox", { name: "Simular cancelamento de Notion" }),
  ).toBeChecked();
  expect(screen.getAllByRole("article")[0]).toHaveTextContent("R$ 52,00");
});
it.each(["/endereco-inexistente", "/assinaturas/id-inexistente", "/simulador/erro"])(
  "retorna 404 em %s",
  async (path) => {
    mount(path);
    await screen.findByRole("heading", {
      name: "404. Este caminho não existe.",
    });
    expect(document.title).toBe("Página não encontrada · AssinaRadar");
    await userEvent.click(
      screen.getByRole("link", { name: "Ver minhas assinaturas" }),
    );
    await screen.findByRole("heading", { name: "Cada serviço no seu lugar." });
    expect(document.title).toBe("Assinaturas · AssinaRadar");
  },
);
it("dados corrompidos podem ser recuperados com confirmação", async () => {
  localStorage.setItem(key, "{");
  mount();
  await screen.findByRole("alert");
  await userEvent.click(
    screen.getByRole("button", { name: "Restaurar exemplos" }),
  );
  await userEvent.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "Confirmar",
    }),
  );
  await screen.findByRole("heading", {
    name: "Suas assinaturas. Tudo sob controle.",
  });
  expect(JSON.parse(localStorage.getItem(key))).toHaveLength(6);
});
it("erro de gravação fica no formulário sem anunciar sucesso", async () => {
  mount("/assinaturas/1");
  await screen.findByRole("heading", { name: "Spotify", level: 1 });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Quota");
  });
  await userEvent.click(
    screen.getByRole("button", { name: "Salvar assinatura" }),
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Não foi possível salvar",
  );
  expect(
    screen.getByRole("heading", { name: "Spotify", level: 1 }),
  ).toBeInTheDocument();
  expect(
    screen.queryByText("Assinatura salva com sucesso."),
  ).not.toBeInTheDocument();
});
it("tooltip abre por clique e fecha com Escape", async () => {
  mount("/");
  await screen.findByRole("heading", {
    name: "Suas assinaturas. Tudo sob controle.",
  });
  const trigger = screen.getAllByRole("button", {
    name: "Mais informações",
  })[0];
  await userEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await userEvent.keyboard("{Escape}");
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});
