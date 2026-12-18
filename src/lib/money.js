export const money = (value, currency = "BRL") =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(value);
export const dateLabel = (value) =>
  new Date(value + "T12:00:00").toLocaleDateString("pt-BR");
export function converted(item, rates) {
  return (
    Math.round((item.amount * rates[item.currency] + Number.EPSILON) * 100) /
    100
  );
}
export function monthly(item, rates) {
  return converted(item, rates) / (item.period === "annual" ? 12 : 1);
}
export function totals(items, rates) {
  const active = items.filter((item) => item.active);
  const month = active.reduce((sum, item) => sum + monthly(item, rates), 0);
  return { month, year: month * 12, count: active.length };
}
export function savings(items, selected, rates) {
  return totals(
    items.filter((item) => selected.includes(item.id)),
    rates,
  );
}
export function validate(item) {
  if (
    !item ||
    typeof item.name !== "string" ||
    !item.name.trim() ||
    item.name.trim().length > 100
  )
    throw new Error("Informe um nome de serviço com até 100 caracteres.");
  if (
    typeof item.category !== "string" ||
    !item.category.trim() ||
    item.category.trim().length > 50
  )
    throw new Error("Informe uma categoria com até 50 caracteres.");
  if (
    item.note != null &&
    (typeof item.note !== "string" || item.note.length > 500)
  )
    throw new Error("As anotações devem ter até 500 caracteres.");
  if (
    !Number.isFinite(item.amount) ||
    item.amount <= 0 ||
    item.amount > 1000000 ||
    Math.abs(item.amount * 100 - Math.round(item.amount * 100)) > 0.00001
  )
    throw new Error(
      "Informe um valor positivo, com até duas casas decimais e até 1.000.000.",
    );
  if (!["BRL", "USD", "EUR", "GBP"].includes(item.currency))
    throw new Error("Moeda inválida.");
  if (!["monthly", "annual"].includes(item.period))
    throw new Error("Periodicidade inválida.");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(item.due) ||
    !Number.isFinite(Date.parse(item.due)) ||
    new Date(item.due).toISOString().slice(0, 10) !== item.due
  )
    throw new Error("Informe uma data válida.");
  if (typeof item.active !== "boolean") throw new Error("Situação inválida.");
  return {
    ...item,
    name: item.name.trim(),
    category: item.category.trim(),
    note: item.note ?? "",
  };
}
