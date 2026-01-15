
export type Emotion = 'neutral' | 'happy' | 'thinking' | 'serious' | 'excited';
export type Action = 'idle' | 'talk' | 'nod' | 'smile';

export interface AikoResponse {
  text: string;
  emotion: Emotion;
  action: Action;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  emotion?: Emotion;
}
