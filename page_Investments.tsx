import { useState } from "react";
import { brl } from "./lib_format";
import { estimateInvestment } from "./domain_calculations";
import type { Investment, Settings } from "./domain_types";

export default function Investments({
  items,
  settings,
  onAdd,
}: {
  items: Investment[];
  settings: Settings;
  onAdd: (i: Investment) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  const [f, setF] = useState<Partial<Investment>>({
    type: "Caixinha",
    cdiPct: 115,
    termMonths: 12,
    monthlyContribution: 0,
    initialAmount: 0,
  });

  const add = async (e: React.FormEvent) => {
    e.preventDefault();

    await onAdd({
      name: f.name || "Investimento",
      institution: f.institution || "",
      type: f.type || "Outro",
      initialAmount: +(f.initialAmount || 0),
      monthlyContribution: +(f.monthlyContribution || 0),
      cdiPct: +(f.cdiPct || 0),
      termMonths: +(f.termMonths || 12),
      objective: f.objective,
    });

    setOpen(false);
  };

  return (
    <div>
      <header className="page-head">
        <div>
          <h1>investimentos</h1>
          <p>acompanhe patrimônio, aportes e projeções.</p>
        </div>

        <button className="primary" onClick={() => setOpen(true)}>
          + investimento
        </button>
      </header>

      <div className="kpi-grid">
        <div className="kpi">
          <span>patrimônio inicial cadastrado</span>
          <strong>
            {brl(items.reduce((a, i) => a + i.initialAmount, 0))}
          </strong>
        </div>

        <div className="kpi">
          <span>aportes mensais planejados</span>
          <strong>
            {brl(items.reduce((a, i) => a + i.monthlyContribution, 0))}
          </strong>
        </div>
      </div>

      <section className="panel table-panel">
        <table>
          <thead>
            <tr>
              <th>investimento</th>
              <th>instituição</th>
              <th>tipo</th>
              <th>saldo inicial</th>
              <th>aporte mensal</th>
              <th>projeção</th>
            </tr>
          </thead>

          <tbody>
            {items.map((i) => {
              const p = estimateInvestment(i, settings.cdiAnnualPct);

              return (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{i.institution}</td>
                  <td>{i.type}</td>
                  <td>{brl(i.initialAmount)}</td>
                  <td>{brl(i.monthlyContribution)}</td>
                  <td>
                    {brl(p.gross)} em {i.termMonths || 12} meses
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {open && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-head">
              <h2>novo investimento</h2>

              <button onClick={() => setOpen(false)}>×</button>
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
                instituição
                <input
                  value={f.institution ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      institution: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                tipo
                <input
                  value={f.type ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      type: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                valor inicial
                <input
                  type="number"
                  step="0.01"
                  value={f.initialAmount ?? ""}
                  onChange={(e) =>
                    setF({
                      ...f,
                      initialAmount: +e.target.value,
                    })
