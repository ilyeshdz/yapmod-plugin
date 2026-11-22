import type { ComposerToolContext } from '@yapmod/types';

export type Target = Pick<ComposerToolContext, 'insertText' | 'focus'>;

export function captureTarget(context: ComposerToolContext): Target {
  if (typeof context.insertText !== 'function') {
    throw new Error('Saved Replies 1.1 requires Yapmod client 1.3.0 or later. Update Yapmod, then reopen the tool.');
  }
  return context;
}

export function insertIntoComposer(target: Target, text: string) {
  const result = target.insertText(text);
  if (!result.ok) {
    const messages = {
      'draft-changed': 'Your draft changed. Reopen Saved Replies from the message box.',
      'stale-target': 'The conversation or composer changed. Reopen Saved Replies from the message box.',
      'max-length': 'This reply would exceed the message length limit. Shorten the draft or reply first.',
      'not-editable': 'This composer cannot be edited right now. Reopen Saved Replies when it is editable.',
    };
    throw new Error(messages[result.reason]);
  }
}
