import React, { useState } from "react";

/* =========================================================================
   VIRTUAL READERS — 가상 K-pop 매거진 독자단 시뮬레이터
   ------------------------------------------------------------------------
   캡션(+비주얼 설명)을 넣으면 서로 다른 팬 유형의 가상 독자가 반응합니다.
   Claude API를 게시물 안에서 직접 호출(= "Claude in Claude")합니다.
   ※ 실제 팔로워 예측이 아니라 팬 심리 기반의 그럴듯함 시뮬레이션입니다.
   ========================================================================= */

const C = {
  paper: "#F7F6FB", card: "#FFFFFF", ink: "#16131E", inkSoft: "#6B6676",
  line: "#E7E4EF", magenta: "#FF2E88", violet: "#5B4BFF", mint: "#00C2A8", amber: "#FFB020",
};
const DISPLAY = "'Fraunces','Pretendard','Apple SD Gothic Neo',Georgia,serif";
const SANS = "'Space Grotesk','Pretendard','Apple SD Gothic Neo',system-ui,sans-serif";

const PERSONAS = [
  { key: "코어 팬덤", emoji: "🩷", desc: "특정 그룹 하드코어 팬. 멤버 디테일·떡밥·진정성에 민감" },
  { key: "비주얼 심미파", emoji: "🖼️", desc: "화보·색감·구도 중심. 예쁘면 무조건 저장" },
  { key: "정보 추구형", emoji: "📰", desc: "컴백·스케줄·팩트. 정보 가치가 없으면 스킵" },
  { key: "알고리즘 캐주얼", emoji: "🌀", desc: "추천으로 유입된 라이트 뷰어. 첫 1초 훅이 전부" },
];

const THEMES = ["무대/직캠", "화보/포토", "멤버 단독", "비하인드", "정보/뉴스"];
const FORMATS = ["릴스", "캐러셀", "단일 이미지"];

export default function App() {
  const [caption, setCaption] = useState(
    "오늘 컴백 무대 비하인드 풀어요 🤍 멤버들이 직접 고른 베스트 컷, 끝까지 보면 깜짝 메시지가?"
  );
  const [visual, setVisual] = useState("멤버 5명 흑백 화보컷, 무대 의상, 카메라 응시");
  const [format, setFormat] = useState("캐러셀");
  const [theme, setTheme] = useState("비하인드");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function run() {
    setLoading(true); setError(""); setResult(null);
    const personaList = PERSONAS.map((p) => `- ${p.key}: ${p.desc}`).join("\n");
    const prompt = `너는 K-pop 매거진 인스타 게시물에 대한 독자 반응 시뮬레이터다.
아래 게시물을 4가지 가상 독자 유형의 입장에서 각각 평가하라.

[독자 유형]
${personaList}

[게시물]
- 포맷: ${format}
- 테마: ${theme}
- 캡션: """${caption}"""
- 비주얼 설명: """${visual}"""

각 유형이 이 게시물에 좋아요를 누를 확률(0~100 정수)과, 그 유형 말투의 솔직한 한 줄 반응(40자 이내)을 정하라.
그리고 전체 종합 점수(0~100)와, 반응을 더 끌어올릴 구체적 개선 팁 2가지(각 50자 이내)를 제시하라.

반드시 아래 JSON만 출력. 마크다운·설명·코드펜스 금지. 한국어로 작성.
{"personas":[{"name":"코어 팬덤","like":0,"reaction":""},{"name":"비주얼 심미파","like":0,"reaction":""},{"name":"정보 추구형","like":0,"reaction":""},{"name":"알고리즘 캐주얼","like":0,"reaction":""}],"overall":{"score":0,"tips":["",""]}}`;

try {
      const res = await fetch("/.netlify/functions/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const clean = data.text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setError("시뮬레이션을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  const scoreColor = (s) =>
    s >= 75 ? C.mint : s >= 50 ? C.violet : s >= 30 ? C.amber : C.magenta;

  return (
    <div style={{ fontFamily: SANS, background: C.paper, color: C.ink, minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        *{box-sizing:border-box;} textarea,input,select{font-family:${SANS};}
        ::selection{background:${C.magenta};color:#fff;}
        @keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
      `}</style>

      <header style={{ background: C.ink, color: "#fff" }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "20px 24px", display: "flex",
          alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 28, letterSpacing: "-0.02em" }}>
            Virtual<span style={{ color: C.magenta }}>Readers</span>
          </span>
          <span style={{ fontSize: 11, letterSpacing: "0.16em", color: "#A8A2B8" }}>
            가상 독자단이 당신의 게시물을 읽습니다
          </span>
        </div>
        <div style={{ height: 3, background: `linear-gradient(90deg,${C.magenta},${C.violet},${C.mint})` }} />
      </header>

      <main style={{ maxWidth: 980, margin: "0 auto", padding: "24px",
        display: "grid", gridTemplateColumns: "minmax(300px,1fr) minmax(320px,1.15fr)", gap: 18 }}>

        {/* 입력 */}
        <div style={{ background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 20 }}>
          <L>캡션</L>
          <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={4}
            style={ta} placeholder="올릴 게시물의 캡션을 그대로 붙여넣으세요" />
          <L>비주얼 설명 <span style={{ color: C.inkSoft, fontWeight: 400 }}>(사진/영상에 뭐가 보이는지)</span></L>
          <textarea value={visual} onChange={(e) => setVisual(e.target.value)} rows={2}
            style={ta} placeholder="예: 멤버 단독 클로즈업, 파스텔 톤, 무대 의상" />
          <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
            <div style={{ flex: 1 }}>
              <L>포맷</L>
              <select value={format} onChange={(e) => setFormat(e.target.value)} style={sel}>
                {FORMATS.map((f) => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <L>테마</L>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} style={sel}>
                {THEMES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <button onClick={run} disabled={loading}
            style={{ marginTop: 18, width: "100%", padding: "13px", borderRadius: 11, border: "none",
              cursor: loading ? "default" : "pointer", fontFamily: SANS, fontWeight: 700, fontSize: 15,
              background: loading ? "#C9C4D6" : C.ink, color: "#fff" }}>
            {loading ? "독자단이 읽는 중…" : "독자 반응 시뮬레이션 ▸"}
          </button>
        </div>

        {/* 결과 */}
        <div>
          {!result && !loading && !error && (
            <div style={{ ...panel, display: "flex", alignItems: "center", justifyContent: "center",
              minHeight: 340, textAlign: "center", color: C.inkSoft, fontSize: 14, lineHeight: 1.7 }}>
              왼쪽에 게시물을 넣고 시뮬레이션을 돌리면<br />가상 독자 4명의 반응이 여기 나타나요.
            </div>
          )}
          {loading && (
            <div style={{ ...panel, minHeight: 340 }}>
              {PERSONAS.map((p, i) => (
                <div key={p.key} style={{ display: "flex", gap: 10, alignItems: "center",
                  padding: "14px 0", borderBottom: i < 3 ? `1px solid ${C.line}` : "none",
                  animation: "pulse 1.2s ease-in-out infinite", animationDelay: `${i * 0.15}s` }}>
                  <span style={{ fontSize: 22 }}>{p.emoji}</span>
                  <span style={{ fontWeight: 600 }}>{p.key}</span>
                  <span style={{ marginLeft: "auto", color: C.inkSoft, fontSize: 13 }}>읽는 중…</span>
                </div>
              ))}
            </div>
          )}
          {error && (
            <div style={{ ...panel, color: C.magenta, minHeight: 120, fontSize: 14 }}>
              {error}
              <button onClick={run} style={{ display: "block", marginTop: 12, padding: "8px 14px",
                border: `1px solid ${C.line}`, borderRadius: 8, background: "#fff", cursor: "pointer",
                fontFamily: SANS, fontWeight: 600 }}>다시 시도</button>
            </div>
          )}

          {result && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: C.ink, color: "#fff", borderRadius: 16, padding: "20px 22px",
                display: "flex", alignItems: "center", gap: 18 }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 46, lineHeight: 1,
                    color: scoreColor(result.overall.score) }}>{result.overall.score}</div>
                  <div style={{ fontSize: 11, color: "#A8A2B8" }}>종합 반응 점수</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, color: "#A8A2B8", marginBottom: 7, letterSpacing: "0.05em" }}>
                    이렇게 바꾸면 더 터져요
                  </div>
                  {result.overall.tips.map((t, i) => (
                    <div key={i} style={{ fontSize: 13, display: "flex", gap: 7, marginBottom: 5, lineHeight: 1.5 }}>
                      <span style={{ color: C.mint }}>▹</span><span style={{ color: "#E4E1EC" }}>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              {result.personas.map((p) => {
                const meta = PERSONAS.find((x) => x.key === p.name) || {};
                return (
                  <div key={p.name} style={{ ...panel, padding: "15px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                      <span style={{ fontSize: 20 }}>{meta.emoji}</span>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                      <span style={{ marginLeft: "auto", fontFamily: DISPLAY, fontWeight: 700,
                        fontSize: 22, color: scoreColor(p.like) }}>{p.like}%</span>
                    </div>
                    <div style={{ height: 6, background: "#F1EFF7", borderRadius: 3, overflow: "hidden", marginBottom: 9 }}>
                      <div style={{ width: `${p.like}%`, height: "100%", background: scoreColor(p.like), borderRadius: 3 }} />
                    </div>
                    <div style={{ fontSize: 13.5, color: C.inkSoft, lineHeight: 1.5, fontStyle: "italic" }}>
                      “{p.reaction}”
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <p style={{ maxWidth: 980, margin: "0 auto", padding: "0 24px 40px", fontSize: 12.5,
        color: C.inkSoft, lineHeight: 1.6 }}>
        ※ 가상 독자는 모델이 이해한 K-pop 팬 심리 기반의 시뮬레이션이며, 실제 팔로워 반응과 다를 수 있어요.
        과거 실데이터로 보정하면 정확도가 올라갑니다.
      </p>
    </div>
  );
}

const ta = { width: "100%", padding: "11px 12px", borderRadius: 10, border: `1px solid ${C.line}`,
  fontSize: 14, resize: "vertical", marginBottom: 14, lineHeight: 1.5, color: C.ink };
const sel = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.line}`,
  fontSize: 14, background: "#fff", color: C.ink, marginBottom: 4 };
const panel = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 16, padding: 20 };
function L({ children }) {
  return <div style={{ fontSize: 12.5, fontWeight: 600, color: C.inkSoft, marginBottom: 7 }}>{children}</div>;
}
