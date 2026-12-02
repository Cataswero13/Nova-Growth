"use client";
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-primary w-full print:hidden">
      🖨️ Imprimir
    </button>
  );
}
