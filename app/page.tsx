import { App } from "@/components/App";

export default function Page() {
  return (
    <>
      <App />
      <noscript>
        <p style={{ padding: "2rem", textAlign: "center" }}>
          다시, 나는 자바스크립트가 필요해요. 브라우저 설정에서 자바스크립트를 켜 주세요.
        </p>
      </noscript>
    </>
  );
}
