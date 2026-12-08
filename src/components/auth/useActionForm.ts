'use client';

import {useState, useTransition} from 'react';
import type {ActionResult} from '@/lib/api/auth';

/** Runs a server action, keeping its error message and field errors for the form. */
export function useActionForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const run = (action: () => Promise<ActionResult>, onOk?: (r: ActionResult) => void) =>
    startTransition(async () => {
      const r = await action();
      setResult(r);
      if (r.ok) onOk?.(r);
    });
  const fieldError = (name: string) => {
    const message = result && !result.ok ? result.fields?.[name] : undefined;
    return message ? {type: 'error' as const, message} : undefined;
  };
  const formError = result && !result.ok && !result.fields ? result.message : null;
  /** Call on any edit so old messages disappear while the person corrects the form. */
  const clear = () => {
    if (result && !result.ok) setResult(null);
  };
  return {isPending, result, run, fieldError, formError, clear};
}
