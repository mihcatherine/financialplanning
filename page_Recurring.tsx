import { useState, type FormEvent } from "react";
import type { RecurringExpense } from "./domain_types";
import { brl } from "./lib_format";

interface RecurringProps {
  items: RecurringExpense[];
  onAdd: (x: RecurringExpense) => Promise<void>;
}

export default function Recurring({
  items,
  onAdd,
}: RecurringProps) {
  const [open, setOpen] = useState(false);

  const [f, setF] = useState<Partial<RecurringExpense>>({
    type: "Recorrente",
    frequency: "Mensal",
    active: true,
    amount: 0,
  });

  const add = async (e: FormEvent) => {
    e.preventDefault();

    await onAdd({
      name: f.name || "Despesa",
      amount: Number(f.amount || 0),
      category: f.category || "Contas",
      type: f.type || "Recorrente",
      frequency: f.frequency || "Mensal",
      dueDay: f.dueDay ? Number(f.dueDay) : undefined,
      active: !!f.active,
    });

    setOpen(false);
  };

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
          onClick={() => setOpen(true)}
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
            {items.map((x) => (
              <tr key={x.id}>
                <td>{x.name}</td>
                <td>{brl(x.amount)}</td>
                <td>{x.category}</td>
                <td>{x.type}</td>
                <td>{x.frequency}</td>
                <td>{x.active ? "ativa" : "inativa"}</td>
              </tr>
            ))}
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

            <form onSubmit={add} className="form-grid">
              <label>
                nome
                <input
                  required
                  value={f.name ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      name: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                valor
                <input
                  type="number"
                  step="0.01"
                  value={f.amount ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      amount: Number(e.target.value),
                    })
                  }
                />
              </label>

              <label>
                categoria
                <input
                  value={f.category ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      category: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                tipo
                <select
                  value={f.type ?? "Recorrente"}
                  onChange={(e) =>
                    setF({
                      ...f,
                      type: e.target.value as RecurringExpense["type"],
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
                  value={f.frequency ?? "Mensal"}
                  onChange={(e) =>
                    setF({
                      ...f,
                      frequency:
                        e.target.value as RecurringExpense["frequency"],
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
                  value={f.dueDay ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      dueDay: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
              </label>

              <div className="modal-actions span2">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setOpen(false)}
                >
                  cancelar
                </button>

                <button type="submit" className="primary">
                  salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
