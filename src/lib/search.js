export function matchesSearch(item, query) {
  const normalize = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .trim();
  return normalize(`${item.name} ${item.category}`).includes(normalize(query));
}
