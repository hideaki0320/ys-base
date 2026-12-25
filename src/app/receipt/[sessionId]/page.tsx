import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { formatPrice, formatTimeSlot } from "@/lib/pricing";
import PrintButton from "./PrintButton";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "領収書",
};

function formatDateJP(dateStr: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date(`${dateStr}T00:00:00+09:00`));
}

const SESSION_ID_RE = /^cs_(live|test)_[A-Za-z0-9]+$/;

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  if (!SESSION_ID_RE.test(sessionId)) {
    notFound();
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data: reservations, error } = await supabase
    .from("ysbase_reservations")
    .select("*")
    .eq("stripe_session_id", sessionId)
    .eq("status", "confirmed");

  if (error || !reservations || reservations.length === 0) {
    notFound();
  }

  const sorted = [...reservations].sort(
    (a, b) => a.slot_hour - b.slot_hour
  );
  const first = sorted[0];

  const subtotal = reservations.reduce(
    (sum, r) => sum + (r.total_price ?? 0),
    0
  );
  const totalDiscount = reservations.reduce(
    (sum, r) => sum + (r.discount_amount ?? 0),
    0
  );
  const totalAmount = subtotal - totalDiscount;

  if (totalAmount <= 0) {
    notFound();
  }

  const taxAmount = Math.floor((totalAmount * 10) / 110);
  const taxExcluded = totalAmount - taxAmount;

  const issuedDate = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(first.created_at ?? new Date()));

  return (
    <div className="pt-20 min-h-screen bg-gray-50 print:pt-0 print:bg-white print:min-h-0">
      <div className="max-w-2xl mx-auto px-4 py-8 print:px-0 print:py-0 print:max-w-none">
        <div className="bg-white border border-gray-200 p-8 sm:p-10 print:border-none print:p-0">
          {/* Header */}
          <div className="text-center mb-8 print:mb-6">
            <h1 className="text-2xl font-black text-gray-900 mb-1">領収書</h1>
            <p className="text-xs text-gray-500">適格簡易請求書</p>
          </div>

          {/* Issuer info */}
          <div className="text-right text-sm text-gray-700 mb-8 print:mb-6">
            <p className="font-bold">株式会社Y.S.C.C.</p>
            <p>〒246-0035 神奈川県横浜市瀬谷区下瀬谷1丁目41-4</p>
            <p>登録番号: T5020001133338</p>
          </div>

          {/* Issue date */}
          <div className="text-sm text-gray-600 mb-6">
            <p>発行日: {issuedDate}</p>
          </div>

          {/* Transaction details */}
          <div className="mb-6">
            <h2 className="text-sm font-bold text-gray-700 mb-3 border-b border-gray-200 pb-2">
              取引内容
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">施設名</span>
                <span>YS-BASE（天然芝スポーツパーク）</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">利用日</span>
                <span>{formatDateJP(first.reservation_date)}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-600">利用時間</span>
                <span className="text-right">
                  {sorted.map((r) => formatTimeSlot(r.slot_hour)).join("、")}
                </span>
              </div>
              {first.customer_name && (
                <div className="flex justify-between">
                  <span className="text-gray-600">予約者名</span>
                  <span>{first.customer_name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Price breakdown */}
          <div className="mb-6">
            <h2 className="text-sm font-bold text-gray-700 mb-3 border-b border-gray-200 pb-2">
              金額明細
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 text-xs">
                  <th className="text-left pb-2 font-normal">時間帯</th>
                  <th className="text-right pb-2 font-normal">利用料金</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.slot_hour} className="border-t border-gray-100">
                    <td className="py-2">{formatTimeSlot(r.slot_hour)}</td>
                    <td className="py-2 text-right">
                      {formatPrice(r.total_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-gray-200 mt-2 pt-3 space-y-1 text-sm">
              {totalDiscount > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">小計</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-green-700">
                    <span>割引</span>
                    <span>-{formatPrice(totalDiscount)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between font-bold text-base pt-1">
                <span>合計（税込）</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Tax breakdown */}
          <div className="bg-gray-50 p-4 rounded-sm text-sm mb-8 print:bg-gray-100 print:mb-6">
            <h2 className="font-bold text-gray-700 mb-2 text-xs">
              消費税の内訳
            </h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500">
                  <th className="text-left pb-1 font-normal">税率</th>
                  <th className="text-right pb-1 font-normal">税抜金額</th>
                  <th className="text-right pb-1 font-normal">消費税額</th>
                  <th className="text-right pb-1 font-normal">税込金額</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-1">10%</td>
                  <td className="py-1 text-right">
                    {formatPrice(taxExcluded)}
                  </td>
                  <td className="py-1 text-right">
                    {formatPrice(taxAmount)}
                  </td>
                  <td className="py-1 text-right">
                    {formatPrice(totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Print button */}
          <div className="text-center">
            <PrintButton />
          </div>
        </div>

        {/* Footer note */}
        <p className="text-xs text-gray-400 text-center mt-4 print:hidden">
          この領収書はインボイス制度に対応した適格簡易請求書です
        </p>
      </div>
    </div>
  );
}
