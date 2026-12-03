import { Client, Account, TablesDB } from "appwrite";

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;

export const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId);

export const account = new Account(client);
export const tables = new TablesDB(client);

export const DB_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;

export const TABLES = {
  settings: import.meta.env.VITE_APPWRITE_TABLE_SETTINGS,
  accounts: import.meta.env.VITE_APPWRITE_TABLE_ACCOUNTS,
  cards: import.meta.env.VITE_APPWRITE_TABLE_CARDS,
  categories: import.meta.env.VITE_APPWRITE_TABLE_CATEGORIES,
  transactions: import.meta.env.VITE_APPWRITE_TABLE_TRANSACTIONS,
  installments: import.meta.env.VITE_APPWRITE_TABLE_INSTALLMENTS,
  recurring: import.meta.env.VITE_APPWRITE_TABLE_RECURRING,
  investments: import.meta.env.VITE_APPWRITE_TABLE_INVESTMENTS,
  investmentTx: import.meta.env.VITE_APPWRITE_TABLE_INVESTMENT_TX,
  goals: import.meta.env.VITE_APPWRITE_TABLE_GOALS,
} as const;

export function assertAppwriteConfig() {
  const required = {
    VITE_APPWRITE_ENDPOINT: endpoint,
    VITE_APPWRITE_PROJECT_ID: projectId,
    VITE_APPWRITE_DATABASE_ID: DB_ID,
  };
  const missing = Object.entries(required).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) throw new Error(`Configuração ausente: ${missing.join(", ")}`);
}