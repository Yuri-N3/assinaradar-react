import initial from "../data/subscriptions.json";
import quotes from "../data/rates.json";
import { validate } from "../lib/money";

const key = "assinaradar-mvp3-v1";
const delay = () => new Promise((resolve) => setTimeout(resolve, 280));
function read() {
  let stored;
  try {
    stored = localStorage.getItem(key);
  } catch {
    throw new Error(
      "O armazenamento deste navegador está bloqueado. Permita o armazenamento local e tente novamente.",
    );
  }
  if (!stored) return structuredClone(initial);
  try {
    const items = JSON.parse(stored);
    if (
      !Array.isArray(items) ||
      items.some((item) => !item || typeof item.id !== "string" || !item.id) ||
      new Set(items.map((item) => item.id)).size !== items.length
    )
      throw new Error();
    return items.map(validate);
  } catch {
    throw new Error(
      "Não foi possível ler os dados salvos neste navegador. Você pode restaurar os exemplos.",
    );
  }
}
function write(items) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    throw new Error(
      "Não foi possível salvar no navegador. Verifique o espaço e as permissões de armazenamento.",
    );
  }
}
export const repository = {
  async list() {
    await delay();
    return read();
  },
  async quotes() {
    await delay();
    return structuredClone(quotes);
  },
  async save(input) {
    await delay();
    const item = validate(input);
    const items = read();
    if (item.id && !items.some((row) => row.id === item.id))
      throw new Error("Assinatura não encontrada.");
    const saved = {
      ...item,
      id: item.id || crypto.randomUUID(),
      color: item.color || "#426e5b",
    };
    write(
      item.id
        ? items.map((row) => (row.id === item.id ? saved : row))
        : [...items, saved],
    );
    return saved;
  },
  async remove(id) {
    await delay();
    write(read().filter((item) => item.id !== id));
  },
  async reset() {
    await delay();
    write(initial);
    return structuredClone(initial);
  },
};
