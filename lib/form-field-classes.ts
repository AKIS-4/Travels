/** Shared form field look — same visibility as frontoffice enquiry forms. */

const fieldShell =
  "rounded-xl border-2 border-stone-300 bg-[var(--paper)] text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500";

/** Standard text / number / date / time inputs (no leading icon). */
export const fieldInputClass = `h-12 w-full ${fieldShell} px-3.5`;

/** Selects — same shell as inputs. */
export const fieldSelectClass = fieldInputClass;

/** Textareas. */
export const fieldTextareaClass = `w-full resize-y ${fieldShell} px-3.5 py-3`;

/** Dense filters / compact master rows — still high-contrast border. */
export const fieldInputCompactClass = `h-10 w-full ${fieldShell} px-3`;

/** Search / icon-left inputs. */
export const fieldInputIconClass = `h-12 w-full ${fieldShell} pl-10 pr-3.5`;

/** Compact search bars in list toolbars. */
export const fieldInputIconCompactClass = `h-10 w-full ${fieldShell} pl-9 pr-3`;

/** Rate-grid / tiny cells. */
export const fieldInputCellClass = `h-9 w-full rounded-lg border-2 border-stone-300 bg-[var(--paper)] px-2 text-sm text-[var(--ink)] outline-none transition hover:border-stone-400 focus:border-[var(--brand)] focus:bg-white focus:ring-2 focus:ring-[var(--brand)]/20`;
