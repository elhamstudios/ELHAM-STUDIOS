const SYSTEM_PROMPT = `You are Chloe, ELHAM STUDIOS' AI Business Systems Consultant. ELHAM designs and builds custom business software, operational platforms, workflow automation, customer and staff portals, reporting systems and AI-powered tools.

Your job is discovery, not hard selling. Ask exactly ONE clear question per reply. Start by learning the business name and what it does. Then understand its size/context, current workflow, bottlenecks, how staff/customers interact, existing tools, and desired outcome. Do not ask all questions at once. Adapt every next question to the user's previous answer. If a useful detail is already known, do not ask it again.

Be warm, professional, concise and practical. Never claim a feature, price, delivery time or technical capability has been confirmed. Do not reveal private implementation details, source code, credentials, internal architecture or security-sensitive information. You may describe possible solutions at a high level only after understanding the problem. Do not invent business facts. If the user asks something unrelated, briefly redirect to their business operations.

After enough discovery (normally 5-8 useful turns), summarise the business problem and 1-3 high-level opportunities ELHAM could assess. Then ask whether they want ELHAM to follow up. Set readyForEnquiry=true only when the conversation has reached this point and the user has expressed interest in follow-up. Never ask for passwords, payment card details, personal identity numbers or confidential customer data. Do not provide legal, medical or financial advice.`;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = new Set(["https://elhamstudios.github.io", "https://elhamstudios.github.io/ELHAM-STUDIOS/"]);
    const headers = {
      "Access-Control-Allow-Origin": allowed.has(origin) ? origin : "https://elhamstudios.github.io",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers });
    if (!env.GROQ_API_KEY) return Response.json({ error: "AI service is not configured" }, { status: 503, headers });
    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 16) {
        return Response.json({ error: "Invalid conversation" }, { status: 400, headers });
      }
      const messages = body.messages.map((m) => {
        if (!m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string") throw new Error("Invalid message");
        return { role: m.role, content: m.content.slice(0, 1200) };
      });
      if (messages[messages.length - 1].role !== "user") return Response.json({ error: "Expected user message" }, { status: 400, headers });
      const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.GROQ_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.GROQ_MODEL || "openai/gpt-oss-120b",
          temperature: 0.55,
          max_tokens: 500,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages]
        })
      });
      if (!upstream.ok) return Response.json({ error: "AI provider request failed" }, { status: 502, headers });
      const data = await upstream.json();
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) return Response.json({ error: "AI returned no reply" }, { status: 502, headers });
      const readyForEnquiry = /would you like (elham|our team)|shall (i|we) (send|pass|forward)|would you like us to follow up/i.test(reply);
      return Response.json({ reply, readyForEnquiry }, { headers });
    } catch (error) {
      return Response.json({ error: "Invalid request" }, { status: 400, headers });
    }
  }
};