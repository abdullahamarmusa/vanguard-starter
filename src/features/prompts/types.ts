export interface PromptActionState {
  status: 'idle' | 'success' | 'error';
  message: string;
}

export interface PromptView {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}
