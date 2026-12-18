import test from "node:test";
import assert from "node:assert/strict";
import { totals, savings, converted, validate } from "../src/lib/money.js";
const rates = { BRL: 1, USD: 5.2, EUR: 5.6, GBP: 6.6 };
const monthly = {
  id: "1",
  name: "Plano",
  category: "Teste",
  amount: 30,
  currency: "BRL",
  period: "monthly",
  due: "2027-01-01",
  active: true,
};
const annual = { ...monthly, id: "2", amount: 120, period: "annual" };
test("rateia anual e ignora pausadas no resumo", () => {
  assert.deepEqual(
    totals([monthly, annual, { ...monthly, active: false }], rates),
    { month: 40, year: 480, count: 2 },
  );
});
test("simulação considera apenas selecionadas ativas sem alterar carteira", () => {
  const items = [monthly, annual];
  assert.deepEqual(savings(items, ["2"], rates), {
    month: 10,
    year: 120,
    count: 1,
  });
  assert.equal(items.length, 2);
  assert.equal(items[1].active, true);
});
test("converte e arredonda em centavos antes de ratear", () => {
  assert.equal(
    converted({ ...monthly, amount: 2, currency: "USD" }, rates),
    10.4,
  );
  assert.equal(
    converted({ ...monthly, amount: 1.01, currency: "GBP" }, rates),
    6.67,
  );
});
test("carteira vazia e seleção inexistente retornam zero", () => {
  assert.equal(totals([], rates).month, 0);
  assert.equal(savings([monthly], ["404"], rates).month, 0);
});
test("valida datas reais, valores e moeda", () => {
  for (const changes of [
    { due: "2027-02-30" },
    { amount: -1 },
    { amount: 0.001 },
    { currency: "XXX" },
    { name: " " },
  ])
    assert.throws(() => validate({ ...monthly, ...changes }));
  assert.equal(validate({ ...monthly, name: " Plano " }).name, "Plano");
});
