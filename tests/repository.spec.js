import { describe, it, expect, vi } from "vitest";
import { repository } from "../src/services/repository";
const key = "assinaradar-mvp3-v1";
const input = {
  name: "Plano teste",
  category: "Educação",
  amount: 12.5,
  currency: "EUR",
  period: "annual",
  due: "2028-02-29",
  active: true,
};
describe("persistência local", () => {
  it("carrega JSON, cria, edita e exclui sem tocar nos exemplos", async () => {
    const original = await repository.list();
    const created = await repository.save(input);
    expect((await repository.list()).length).toBe(original.length + 1);
    await repository.save({ ...created, amount: 20 });
    expect(
      (await repository.list()).find((x) => x.id === created.id).amount,
    ).toBe(20);
    await repository.remove(created.id);
    expect(await repository.list()).toEqual(original);
  });
  it("não substitui uma carteira vazia por exemplos", async () => {
    localStorage.setItem(key, "[]");
    expect(await repository.list()).toEqual([]);
  });
  it.each(["{bad", "null", "[null]", JSON.stringify([{ ...input, id: 4 }])])(
    "recusa dados corrompidos: %s",
    async (stored) => {
      localStorage.setItem(key, stored);
      await expect(repository.list()).rejects.toThrow("Não foi possível ler");
      expect(localStorage.getItem(key)).toBe(stored);
    },
  );
  it("restaura dados corrompidos apenas pela operação explícita", async () => {
    localStorage.setItem(key, "{");
    const restored = await repository.reset();
    expect(await repository.list()).toEqual(restored);
  });
  it("informa armazenamento bloqueado", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    await expect(repository.list()).rejects.toThrow("bloqueado");
  });
  it("falha de gravação preserva a carteira anterior", async () => {
    const original = await repository.list();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    await expect(repository.save(input)).rejects.toThrow(
      "Não foi possível salvar",
    );
    expect(await repository.list()).toEqual(original);
  });
  it("recusa edição de ID inexistente", async () => {
    await expect(repository.save({ ...input, id: "missing" })).rejects.toThrow(
      "não encontrada",
    );
  });
  it("devolve cotações independentes do objeto original", async () => {
    const q = await repository.quotes();
    q.rates.USD = 999;
    expect((await repository.quotes()).rates.USD).toBe(5.2);
  });
});
