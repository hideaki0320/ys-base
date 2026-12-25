import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, FileText } from "lucide-react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "予約完了",
};

export default async function ReservationCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-8 sm:p-12 border border-gray-100 rounded-sm">
          <div className="w-14 h-14 bg-green-50 flex items-center justify-center mx-auto mb-6 rounded-full">
            <CircleCheck size={28} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-black text-primary mb-4">
            お支払いが完了しました
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            ご予約・お支払いいただきありがとうございます。
            <br />
            ご予約確定のお知らせをメールでお送りします。
            <br />
            届かない場合は迷惑メールフォルダもご確認ください。
            <br />
            当日のご来場をお待ちしております。
          </p>

          {session_id && (
            <div className="bg-gray-50 border border-gray-200 rounded-sm p-4 mb-8 text-left">
              <div className="flex items-center gap-2 mb-2">
                <FileText size={16} className="text-primary" />
                <span className="text-sm font-bold text-gray-700">領収書</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">
                インボイス対応の領収書（適格簡易請求書）をご確認いただけます。
              </p>
              <Link
                href={`/receipt/${session_id}`}
                className="inline-block text-sm text-primary font-bold hover:underline"
              >
                領収書を表示する
              </Link>
              <p className="text-xs text-gray-400 mt-2">
                表示されない場合は、少し時間をおくか、確認メールのリンクからご確認ください。
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="bg-primary hover:bg-primary-light text-white font-bold px-8 py-3 text-sm transition-colors rounded-sm"
            >
              トップに戻る
            </Link>
            <Link
              href="/reserve/calendar"
              className="border border-gray-200 text-primary hover:bg-gray-50 font-bold px-8 py-3 text-sm transition-colors rounded-sm"
            >
              別の日を予約する
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
