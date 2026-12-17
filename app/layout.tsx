import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "코딩 오답노트",
  description: "프로그래밍 수업에서 틀린 문제를 단원별로 기록하고 복습 여부를 관리합니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <header className="bg-navy-800 text-white">
          <div className="mx-auto flex max-w-3xl items-center px-4 py-4">
            <Link href="/" className="text-lg font-bold tracking-tight">
              코딩 오답노트
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
