"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="bg-primary text-white font-bold px-6 py-3 text-sm hover:bg-primary-light transition-colors rounded-sm print:hidden"
    >
      この領収書を印刷する
    </button>
  );
}
