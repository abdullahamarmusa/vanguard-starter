'use client';

import { useActionState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deletePromptAction } from '@/app/actions/prompts';
import type { PromptActionState } from '@/features/prompts/types';

const INITIAL: PromptActionState = { status: 'idle', message: '' };

export function DeletePromptButton({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(
    deletePromptAction,
    INITIAL,
  );

  return (
    <form action={formAction} className="shrink-0">
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="xs"
        loading={pending}
        aria-label="Delete prompt"
        title="Delete prompt"
        className="text-text-muted hover:text-danger"
      >
        {!pending && <Trash2 className="h-3.5 w-3.5" />}
      </Button>
      {state.status === 'error' && (
        <p role="alert" className="text-danger mt-1 max-w-[140px] text-[10px]">
          {state.message}
        </p>
      )}
    </form>
  );
}
