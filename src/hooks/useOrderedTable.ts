import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { PublishStatus } from '../types/portfolio';

export interface OrderedRecord {
  id: string;
  sort_order: number;
  status: PublishStatus;
}

interface UseOrderedTableOptions<TRecord extends OrderedRecord> {
  table: 'skill_categories' | 'experiences' | 'education';
  mode: 'public' | 'admin';
  normalize: (row: Record<string, unknown>) => TRecord;
}

export function useOrderedTable<TRecord extends OrderedRecord, TInput extends { status: PublishStatus }>({
  table,
  mode,
  normalize,
}: UseOrderedTableOptions<TRecord>) {
  const [items, setItems] = useState<TRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(isSupabaseConfigured && supabase),
  );
  const [error, setError] = useState<string | null>(null);

  const queryRows = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { rows: [] as TRecord[], errorMessage: null as string | null };
    }

    let query = supabase
      .from(table)
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (mode === 'public') {
      query = query.eq('status', 'published');
    }

    const { data, error: fetchError } = await query;
    if (fetchError) {
      return { rows: [] as TRecord[], errorMessage: fetchError.message };
    }

    return {
      rows: (data ?? []).map((row) => normalize(row as Record<string, unknown>)),
      errorMessage: null as string | null,
    };
  }, [mode, normalize, table]);

  const refetch = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setItems([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { rows, errorMessage } = await queryRows();
    if (errorMessage) {
      setError(errorMessage);
    } else {
      setItems(rows);
    }
    setLoading(false);
  }, [queryRows]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    queryRows().then(({ rows, errorMessage }) => {
      if (!active) return;
      if (errorMessage) {
        setError(errorMessage);
      } else {
        setItems(rows);
      }
      setLoading(false);
    });

    const channel = supabase
      .channel(`${table}-changes-${mode}`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        refetch();
      })
      .subscribe();

    return () => {
      active = false;
      supabase?.removeChannel(channel);
    };
  }, [mode, queryRows, refetch, table]);

  const createItem = useCallback(
    async (input: TInput): Promise<TRecord> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const nextOrder =
        items.reduce((max, item) => Math.max(max, item.sort_order), -1) + 1;

      const { data, error: insertError } = await supabase
        .from(table)
        .insert({ ...input, sort_order: nextOrder } as Record<string, unknown>)
        .select('*')
        .single();

      if (insertError) throw new Error(insertError.message);
      const created = normalize(data as Record<string, unknown>);
      setItems((prev) => [...prev, created]);
      return created;
    },
    [items, normalize, table],
  );

  const updateItem = useCallback(
    async (id: string, input: Partial<TInput>): Promise<TRecord> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const { data, error: updateError } = await supabase
        .from(table)
        .update(input as Record<string, unknown>)
        .eq('id', id)
        .select('*')
        .single();

      if (updateError) throw new Error(updateError.message);
      const updated = normalize(data as Record<string, unknown>);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    },
    [normalize, table],
  );

  const toggleStatus = useCallback(
    async (item: TRecord): Promise<TRecord> => {
      const nextStatus: PublishStatus = item.status === 'published' ? 'draft' : 'published';
      return updateItem(item.id, { status: nextStatus } as Partial<TInput>);
    },
    [updateItem],
  );

  const reorderItem = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<void> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const idx = items.findIndex((item) => item.id === id);
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || targetIdx < 0 || targetIdx >= items.length) return;

      const reordered = [...items];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);

      const results = await Promise.all(
        reordered.map((entry, order) =>
          supabase!.from(table).update({ sort_order: order }).eq('id', entry.id),
        ),
      );
      const failed = results.find((res) => res.error);
      if (failed?.error) throw new Error(failed.error.message);

      setItems(reordered.map((entry, order) => ({ ...entry, sort_order: order })));
    },
    [items, table],
  );

  const deleteItem = useCallback(
    async (id: string): Promise<void> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
      if (deleteError) throw new Error(deleteError.message);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [table],
  );

  return {
    items,
    loading,
    error,
    refetch,
    createItem,
    updateItem,
    toggleStatus,
    reorderItem,
    deleteItem,
  };
}
