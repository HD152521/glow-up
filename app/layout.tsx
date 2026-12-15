import type { Metadata, Viewport } from "next";

import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const TITLE = "다시, 나 · 이별 후 글로우업 다이어리";
const DESCRIPTION =
  "헤어진 다음 날부터 쓰는 회복 다이어리. 매일 작은 미션, 기분 날씨, 안 보내는 편지, 연락 참기 버튼으로 천천히 글로우업해요. 모든 기록은 내 브라우저에만 저장돼요.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "다시, 나",
  keywords: ["이별", "이별 극복", "헤어짐", "글로우업", "이별 후", "연락 참기", "보내지 않는 편지", "회복 다이어리"],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "ko_KR",
    siteName: "다시, 나",
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
  appleWebApp: { capable: true, title: "다시, 나", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0b19" },
  ],
};

/** 첫 페인트 전에 저장된 테마를 적용해 깜빡임 방지 */
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem("glow-up:v1")||"null");if(s&&s.theme==="night"){document.documentElement.dataset.theme="night";}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" data-theme="dawn" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
