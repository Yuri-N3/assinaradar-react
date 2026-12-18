import { createContext, useContext, useEffect, useState } from "react";
import { repository } from "../services/repository";

const Context = createContext(null);
export function SubscriptionsProvider({ children }) {
  const [items, setItems] = useState([]);
  const [quotes, setQuotes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function load() {
    setLoading(true);
    setError("");
    try {
      const [list, rates] = await Promise.all([
        repository.list(),
        repository.quotes(),
      ]);
      setItems(list);
      setQuotes(rates);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);
  async function save(item) {
    const result = await repository.save(item);
    setItems((current) =>
      current.some((row) => row.id === result.id)
        ? current.map((row) => (row.id === result.id ? result : row))
        : [...current, result],
    );
    setNotice("Assinatura salva com sucesso.");
    return result;
  }
  async function remove(id) {
    await repository.remove(id);
    setItems((current) => current.filter((item) => item.id !== id));
    setNotice("Assinatura excluída.");
  }
  async function reset() {
    const [restored, rates] = await Promise.all([
      repository.reset(),
      repository.quotes(),
    ]);
    setItems(restored);
    setQuotes(rates);
    setError("");
    setNotice("Dados de exemplo restaurados.");
  }
  return (
    <Context.Provider
      value={{
        items,
        quotes,
        loading,
        error,
        notice,
        setNotice,
        load,
        save,
        remove,
        reset,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useSubscriptions = () => useContext(Context);
