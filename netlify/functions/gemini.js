export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { prompt } = await req.json();

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash:generateContent?key=" +
    process.env.GEMINI_API_KEY;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  const data = await res.json();
  // Gemini 응답에서 텍스트만 추출
  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  return Response.json({ text });
};