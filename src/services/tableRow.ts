import type { Database } from './database.types';

type Tables = Database['public']['Tables'];

/** A row as stored in the given table, for example `TableRow<'tasks'>`. */
export type TableRow<TableName extends keyof Tables> = Tables[TableName]['Row'];
