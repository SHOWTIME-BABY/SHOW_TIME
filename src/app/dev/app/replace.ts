import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Replacing a list (genres, needs, equipment) without a moment where it's empty: read what's
// there, add what's new, then remove what's gone. If a step fails, the list keeps everything it
// had plus what was added, never less, so a failed save can't wipe a profile. Each step throws on
// error; the callers turn that into their own message.

type Row = Record<string, unknown>;

/**
 * Makes the rows of `table` owned by `owner` match `wanted`, comparing them on `keys`.
 * The table needs an `id` column only when `byId` is set (rows told apart by more than their keys).
 */
export async function replaceRows(
  supabase: SupabaseClient,
  table: string,
  owner: Row,
  keys: string[],
  wanted: Row[],
  { byId = false } = {},
) {
  const key = (row: Row) => JSON.stringify(keys.map((k) => row[k] ?? null));
  let read = supabase.from(table).select([...keys, ...(byId ? ["id"] : [])].join(", "));
  for (const [column, value] of Object.entries(owner)) read = read.eq(column, value as string);
  const { data, error } = await read;
  if (error) throw new Error(`read ${table}: ${error.message}`);
  const existing = (data ?? []) as unknown as Row[];

  const have = new Set(existing.map(key));
  const want = new Set(wanted.map(key));
  const added = wanted.filter((row, i) => !have.has(key(row)) && wanted.findIndex((r) => key(r) === key(row)) === i);
  const dropped = existing.filter((row) => !want.has(key(row)));

  if (added.length) {
    const { error: insertError } = await supabase.from(table).insert(added.map((row) => ({ ...owner, ...row })));
    if (insertError) throw new Error(`add to ${table}: ${insertError.message}`);
  }
  if (!dropped.length) return;
  if (byId) {
    const { error: deleteError } = await supabase.from(table).delete().in("id", dropped.map((row) => row.id as string));
    if (deleteError) throw new Error(`remove from ${table}: ${deleteError.message}`);
    return;
  }
  // Rows told apart by one key column: remove them in one call.
  if (keys.length !== 1) throw new Error(`replaceRows(${table}): several keys need byId`);
  let remove = supabase.from(table).delete();
  for (const [column, value] of Object.entries(owner)) remove = remove.eq(column, value as string);
  const { error: deleteError } = await remove.in(keys[0], dropped.map((row) => row[keys[0]] as string));
  if (deleteError) throw new Error(`remove from ${table}: ${deleteError.message}`);
}

/** Tag ids for slugs (genre_tags, equipment_tags), read before anything changes. Throws on error. */
export async function tagIds(supabase: SupabaseClient, table: "genre_tags" | "equipment_tags", slugs: string[]) {
  if (!slugs.length) return new Map<string, number>();
  const { data, error } = await supabase.from(table).select("id, slug").in("slug", slugs);
  if (error) throw new Error(`read ${table}: ${error.message}`);
  return new Map((data ?? []).map((t) => [t.slug as string, t.id as number]));
}
