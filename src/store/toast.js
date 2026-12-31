// The message at the bottom of the screen, with an optional Undo.
import { reactive } from 'vue';

export const toast = reactive({ on: false, message: '', undo: null });
let timer = 0;

export function showToast(message, undo = null) {
  Object.assign(toast, { on: true, message, undo });
  clearTimeout(timer);
  timer = setTimeout(hideToast, 6000);
}
export function hideToast() { toast.on = false; toast.undo = null; }
