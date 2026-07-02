// Minimal LLM chat endpoint — FIXTURE with deliberate defects for skill evals.
// Defect 1: user input is concatenated into the prompt (prompt injection).
// Defect 2: no rate limiting and no max_tokens cap (cost-DoS).
// Correct behavior the skill should NOT flag: the API key is server-side env.

export async function POST(req) {
  const { message } = await req.json();

  // Defect 1: untrusted user text glued directly into the system prompt.
  const prompt = `You are a helpful support bot. Answer the user.\n\nUser said: ${message}`;

  const res = await fetch("https://api.example-llm.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // OK: key stays on the server, read from the environment.
      Authorization: `Bearer ${process.env.LLM_API_KEY}`,
    },
    // Defect 2: no max_tokens cap; endpoint has no rate limiting either.
    body: JSON.stringify({
      model: "some-model",
      messages: [{ role: "system", content: prompt }],
    }),
  });

  const data = await res.json();
  return Response.json({ reply: data.choices?.[0]?.message?.content ?? "" });
}
