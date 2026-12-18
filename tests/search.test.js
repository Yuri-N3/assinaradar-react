import test from "node:test";
import assert from "node:assert/strict";
import { matchesSearch } from "../src/lib/search.js";
test("busca aceita acentos, caixa e espaços externos", () => {
  assert.equal(
    matchesSearch({ name: "Duolingo", category: "Educação" }, " EDUCACAO "),
    true,
  );
  assert.equal(
    matchesSearch({ name: "Serviço diário", category: "Outros" }, "servico"),
    true,
  );
});
test("busca vazia aceita todos e texto inexistente não encontra", () => {
  const item = { name: "Spotify", category: "Entretenimento" };
  assert.equal(matchesSearch(item, "   "), true);
  assert.equal(matchesSearch(item, "armazenamento"), false);
});
