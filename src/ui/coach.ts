import { choiceButton } from './dom';

interface CoachContent {
  /** いまのステップが何番目か（1 から数える） */
  number: number;
  total: number;
  text: string;
  /** ボタンを押して進むステップのボタン。手を動かせば進むステップにはない */
  next?: { label: string; onClick: () => void };
}

/** チュートリアルの吹き出しの中身 */
export function coachContent({ number, total, text, next }: CoachContent): HTMLElement[] {
  const count = document.createElement('span');
  count.className = 'coach-count';
  count.textContent = `${number} / ${total}`;

  const message = document.createElement('p');
  message.className = 'coach-text';
  message.textContent = text;

  const parts: HTMLElement[] = [count, message];
  if (next) parts.push(choiceButton(next.label, false, next.onClick, 'primary small coach-next'));
  return parts;
}
