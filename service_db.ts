import { ID, Permission, Query, Role } from "appwrite";
import { tables, DB_ID, TABLES } from "./lib_appwrite";

function permissionsForUser(userId: string) {
  return [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ];
}

export async function listUserRows<T = any>(
  tableId: string,
  userId: string
): Promise<T[]> {
  const res = await tables.listRows({
    databaseId: DB_ID,
    tableId,
    queries: [
      Query.equal("userId", userId),
      Query.limit(100),
    ],
  });

  return res.rows as T[];
}

export async function listRowsByUser<T = any>(
  tableId: string,
  userId: string
): Promise<T[]> {
  const res = await tables.listRows({
    databaseId: DB_ID,
    tableId,
    queries: [
      Query.equal("userId", userId),
      Query.limit(100),
    ],
  });

  return res.rows as T[];
}

export async function createUserRow<T extends Record<string, unknown>>(
  tableId: string,
  userId: string,
  data: T
) {
  return tables.createRow({
    databaseId: DB_ID,
    tableId,
    rowId: ID.unique(),
    data: {
      ...data,
      userId,
    },
    permissions: permissionsForUser(userId),
  });
}

export async function updateRow<T extends Record<string, unknown>>(
  tableId: string,
  rowId: string,
  data: T
) {
  return tables.updateRow({
    databaseId: DB_ID,
    tableId,
    rowId,
    data,
  });
}

export async function deleteRow(
  tableId: string,
  rowId: string
) {
  return tables.deleteRow({
    databaseId: DB_ID,
    tableId,
    rowId,
  });
}

export { TABLES };
