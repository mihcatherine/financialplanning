import { useEffect, useState } from "react";
import { assertAppwriteConfig, TABLES } from "./lib_appwrite";
import { currentUser, logout } from "./service_auth";
import {
  createUserRow,
  listRowsByUser,
  updateRow,
  deleteRow,
} from "./service_db";

import Layout from "./component_Layout";
import Auth from "./page_Auth";
import Dashboard from "./page_Dashboard";
import Transactions from "./page_Transactions";
import Cards from "./page_Cards";
import Investments from "./page_Investments";
import Goals from "./page_Goals";
import Recurring from "./page_Recurring";
import Settings from "./page_Settings";

import type {
  Card,
  Goal,
  Investment,
  RecurringExpense,
  Settings as SettingsType,
  Transaction,
} from "./domain_types";

const RECURRING_TABLE = "recurringExpenses";

const defaultSettings: SettingsType = {
  salaryGross: 0,
  inssPct: 0.09,
  payrollOtherDiscounts: 0,
  firstPaymentPct: 0.4,
  firstPaymentDay: 20,
  secondPaymentBusinessDays: 5,
  otherMonthlyIncome: 0,
  variableBudget: 0,
  cdiAnnualPct: 0.15,
  currency: "BRL",
};

function frequencyFromDatabase(
  value: string
): RecurringExpense["frequency"] {
  if (value === "weekly") return "Semanal";
  if (value === "yearly") return "Anual";
  return "Mensal";
}

function frequencyToDatabase(
  value: RecurringExpense["frequency"]
): string {
  if (value === "Semanal") return "weekly";
  if (value === "Anual") return "yearly";
  return "monthly";
}

function recurringFromDatabase(row: any): RecurringExpense {
  const date = row.nextDate ? new Date(row.nextDate) : null;

  return {
    id: row.$id,
    name: row.description,
    amount: Number(row.amount),
    category: row.category,
    account: row.account,
    frequency: frequencyFromDatabase(row.frequency),
    nextDate: row.nextDate,
    dueDay: date ? date.getDate() : undefined,
    type: "Fixa",
    active: Boolean(row.active),
  };
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState("dashboard");

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [settings, setSettings] = useState(defaultSettings);

  async function loadData(u: any) {
    const [
      tx,
      c,
      inv,
      g,
      r,
      s,
    ] = await Promise.all([
      listRowsByUser<Transaction>(TABLES.transactions, u.$id),
      listRowsByUser<Card>(TABLES.cards, u.$id),
      listRowsByUser<Investment>(TABLES.investments, u.$id),
      listRowsByUser<Goal>(TABLES.goals, u.$id),
      listRowsByUser<any>(RECURRING_TABLE, u.$id),
      listRowsByUser<SettingsType>(TABLES.settings, u.$id),
    ]);

    setTransactions(tx);
    setCards(c);
    setInvestments(inv);
    setGoals(g);
    setRecurring(r.map(recurringFromDatabase));

    if (s[0]) {
      setSettings(s[0]);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        assertAppwriteConfig();

        const u = await currentUser();

        if (u) {
          setUser(u);
          await loadData(u);
        }
      } catch (e) {
        console.error("Erro ao carregar aplicação:", e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  async function addTx(t: Transaction) {
    const r = await createUserRow(
      TABLES.transactions,
      user.$id,
      t as any
    );

    setTransactions((current) => [...current, r as any]);
  }

  async function addCard(c: Card) {
    const r = await createUserRow(
      TABLES.cards,
      user.$id,
      c as any
    );

    setCards((current) => [...current, r as any]);
  }

  async function addInv(i: Investment) {
    const r = await createUserRow(
      TABLES.investments,
      user.$id,
      i as any
    );

    setInvestments((current) => [...current, r as any]);
  }

  async function addGoal(g: Goal) {
    const r = await createUserRow(
      TABLES.goals,
      user.$id,
      g as any
    );

    setGoals((current) => [...current, r as any]);
  }

  async function addRecurring(item: RecurringExpense) {
    const payload = {
      description: item.name.trim(),
      amount: Number(item.amount),
      category: item.category,
      account: item.account.trim(),
      frequency: frequencyToDatabase(item.frequency),
      nextDate: item.nextDate,
      active: item.active,
    };

    if (!payload.description) {
      throw new Error("Informe o nome da despesa.");
    }

    if (!payload.account) {
      throw new Error("Informe a conta vinculada.");
    }

    if (!payload.nextDate) {
      throw new Error("Informe o próximo vencimento.");
    }

    const saved = await createUserRow(
      RECURRING_TABLE,
      user.$id,
      payload
    );

    setRecurring((current) => [
      ...current,
      recurringFromDatabase(saved),
    ]);
  }

  async function saveSettings(s: SettingsType) {
    if (settings.id) {
      await updateRow(
        TABLES.settings,
        settings.id,
        s as any
      );

      setSettings(s);
    } else {
      const r = await createUserRow(
        TABLES.settings,
        user.$id,
        s as any
      );

      setSettings(r as any);
    }
  }

  async function deleteTx(id: string) {
    await deleteRow(TABLES.transactions, id);

    setTransactions((current) =>
      current.filter((t) => t.id !== id)
    );
  }

  if (!ready) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          carregando…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Auth
        onSuccess={async () => {
          const u = await currentUser();

          if (u) {
            setUser(u);
            await loadData(u);
          }
        }}
      />
    );
  }

  let content: any;

  const props = {
    transactions,
    cards,
    investments,
    goals,
    recurring,
    settings,
  };

  if (page === "dashboard") {
    content = <Dashboard {...props} />;
  }

  if (page === "transactions") {
    content = (
      <Transactions
        transactions={transactions}
        cards={cards}
        onAdd={addTx}
        onDelete={deleteTx}
      />
    );
  }

  if (page === "cards") {
    content = (
      <Cards
        cards={cards}
        transactions={transactions}
        onAdd={addCard}
      />
    );
  }

  if (page === "investments") {
    content = (
      <Investments
        items={investments}
        settings={settings}
        onAdd={addInv}
      />
    );
  }

  if (page === "goals") {
    content = (
      <Goals
        goals={goals}
        onAdd={addGoal}
      />
    );
  }

  if (page === "recurring") {
    content = (
      <Recurring
        items={recurring}
        onAdd={addRecurring}
      />
    );
  }

  if (page === "settings") {
    content = (
      <Settings
        settings={settings}
        onSave={saveSettings}
      />
    );
  }

  return (
    <Layout
      page={page}
      setPage={setPage}
      onLogout={async () => {
        await logout();
        setUser(null);
      }}
    >
      {content}
    </Layout>
  );
}
