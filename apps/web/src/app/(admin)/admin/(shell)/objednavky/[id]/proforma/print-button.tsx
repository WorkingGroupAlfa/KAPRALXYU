'use client';

export function PrintButton() {
  return (
    <button
      type="button"
      className="rounded border border-ink px-3 py-1 text-sm font-semibold"
      onClick={() => window.print()}
    >
      Печать / сохранить PDF
    </button>
  );
}
