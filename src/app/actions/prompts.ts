'use server';

import { revalidatePath } from 'next/cache';
import { promptIdSchema, promptInputSchema } from '@/lib/validation';
import { DatabaseNotConfiguredError } from '@/server/db';
import { createPrompt, deletePrompt } from '@/server/db/prompts';
import type { PromptActionState } from '@/features/prompts/types';

const INITIAL_ERROR: PromptActionState = {
  status: 'error',
  message: 'The prompt could not be saved.',
};

export async function createPromptAction(
  _previous: PromptActionState,
  formData: FormData,
): Promise<PromptActionState> {
  const parsed = promptInputSchema.safeParse({
    title: formData.get('title'),
    body: formData.get('body'),
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message:
        parsed.error.issues[0]?.message ?? 'Check the prompt fields and retry.',
    };
  }

  try {
    await createPrompt(parsed.data);
    revalidatePath('/prompts');

    return { status: 'success', message: 'Prompt saved.' };
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return { status: 'error', message: error.message };
    }

    console.error('Failed to create prompt:', error);
    return INITIAL_ERROR;
  }
}

export async function deletePromptAction(
  _previous: PromptActionState,
  formData: FormData,
): Promise<PromptActionState> {
  const parsed = promptIdSchema.safeParse(formData.get('id'));

  if (!parsed.success) {
    return {
      status: 'error',
      message:
        parsed.error.issues[0]?.message ?? 'Missing or invalid prompt id.',
    };
  }

  try {
    const deleted = await deletePrompt(parsed.data);

    if (!deleted) {
      return { status: 'error', message: 'That prompt no longer exists.' };
    }

    revalidatePath('/prompts');
    return { status: 'success', message: 'Prompt deleted.' };
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return { status: 'error', message: error.message };
    }

    console.error('Failed to delete prompt:', error);
    return { status: 'error', message: 'The prompt could not be deleted.' };
  }
}
