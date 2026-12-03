import { useState } from "react";
import type { FormEvent } from "react";
import type { RecurringExpense } from "./domain_types";
import { brl } from "./lib_format";

type Props = {
  items: RecurringExpense[];
  onAdd: (item: RecurringExpense) => Promise<void>;
};

export default function Recurring({ items, onAdd }: Props) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState<Partial<RecurringExpense>>({
    type: "Fixa",
    frequency: "Mensal",
    active: true,
    amount: 0,
  });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!form.name?.trim()) {
      setError("Informe o nome da despesa.");
      return;
    }

    if (!form.amount || form.amount <= 0) {
      setError("Informe um valor maior que zero.");
      return;
    }

    setSaving(true);

    try {
      await onAdd({
        name: form.name.trim(),
        amount: Number(form.amount),
        category: form.category?.trim() || "Contas",
        type: form.type || "Fixa",
        frequency: form.frequency || "Mensal",
        dueDay: form.dueDay
          ? Number(form.dueDay)
          : undefined,
        active: true,
      });

      setForm({
        type: "Fixa",
        frequency: "Mensal",
        active: true,
        amount: 0,
      });

      setOpen(false);
    } catch (err) {
      console.error("Erro ao salvar despesa fixa:", err);

      const message =
        err instanceof Error
          ? err.message
          : String(err);

      setError(`Não foi possível salvar: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>despesas fixas</h1>
          <p>
            compromissos recorrentes considerados no planejamento.
          </p>
        </div>

        <button
          className="primary"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
        >
          + nova despesa
        </button>
      </header>

      <section className="panel table-panel">
        <table>
          <thead>
            <tr>
              <th>despesa</th>
              <th>valor</th>
              <th>categoria</th>
              <th>tipo</th>
              <th>frequência</th>
              <th>status</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{brl(item.amount)}</td>
                <td>{item.category}</td>
                <td>{item.type}</td>
                <td>{item.frequency}</td>
                <td>
                  {item.active ? "ativa" : "inativa"}
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan={6}>
                  nenhuma despesa cadastrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {open && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-head">
              <h2>nova despesa</h2>

              <button
                type="button"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="form-grid"
            >
              <label>
                nome
                <input
                  required
                  value={form.name ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                valor
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      amount: Number(e.target.value),
                    })
                  }
                />
              </label>

              <label>
                categoria
                <input
                  value={form.category ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                tipo
                <select
                  value={form.type ?? "Fixa"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value,
                    })
                  }
                >
                  <option>Fixa</option>
                  <option>Variável</option>
                  <option>Parcelada</option>
                  <option>Recorrente</option>
                </select>
              </label>

              <label>
                frequência
                <select
                  value={form.frequency ?? "Mensal"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      frequency: e.target.value,
                    })
                  }
                >
                  <option>Mensal</option>
                  <option>Semanal</option>
                  <option>Quinzenal</option>
                  <option>Anual</option>
                  <option>Único</option>
                </select>
              </label>

              <label>
                dia de vencimento
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={form.dueDay ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      dueDay: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
              </label>

              {error && (
                <div className="span2" role="alert">
                  <p style={{ color: "#c0392b" }}>
                    {error}
                  </p>
                </div>
              )}

              <div className="modal-actions span2">
                <button
                  type="button"
                  className="secondary"
                  disabled={saving}
                  onClick={() => setOpen(false)}
                >
                  cancelar
                </button>

                <button
                  type="submit"
                  className="primary"
                  disabled={saving}
                >
                  {saving ? "salvando..." : "salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
