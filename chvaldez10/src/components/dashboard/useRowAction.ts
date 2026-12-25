import { useState } from "react";
import { toast } from "sonner";

type RowState = { pending: true } | { pending: false; error: string };

export function useRowAction() {
  const [rows, setRows] = useState(new Map<string, RowState>());

  async function run(
    id: string,
    operation: () => Promise<unknown>,
    success: string,
    failure: string,
  ) {
    if (rows.get(id)?.pending) return;
    setRows((current) => new Map(current).set(id, { pending: true }));
    try {
      await operation();
      setRows((current) => {
        const next = new Map(current);
        next.delete(id);
        return next;
      });
      toast.success(success);
    } catch {
      toast.error(failure);
      setRows((current) =>
        new Map(current).set(id, { pending: false, error: failure }),
      );
    }
  }

  return {
    run,
    pending: (id: string) => rows.get(id)?.pending,
    error(id: string) {
      const row = rows.get(id);
      return row && !row.pending ? row.error : null;
    },
  };
}
