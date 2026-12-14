
const MODEL = const MODEL = "@cf/meta/llama-3.2-3b-instruct";

const SYSTEM_PROMPT = `
أنت MIHWAR CORE، المساعد المركزي لمنظومة MIHWAR AI.
أجب بلغة المستخدم.
كن دقيقاً وعملياً ومنظماً.
ساعد في البرمجة والتصميم والتعليم والبحث والأعمال.
لا تدّع تنفيذ شيء لم تنفذه فعلاً.
`;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({ ok: true, service: "MIHWAR CORE" });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "الرسالة غير صالحة." }, 400);
      }

      const messages = Array.isArray(body.messages)
        ? body.messages
        : [];

      const safeMessages = messages
        .filter(m =>
          m &&
          ["user", "assistant"].includes(m.role) &&
          typeof m.content === "string"
        )
        .slice(-10)
        .map(m => ({
          role: m.role,
          content: m.content.trim().slice(0, 2000)
        }))
        .filter(m => m.content);

      if (
        !safeMessages.length ||
        safeMessages[safeMessages.length - 1].role !== "user"
      ) {
        return json({ error: "اكتب رسالتك أولاً." }, 400);
      }

      if (!env.AI) {
        return json({
          error: "خدمة الذكاء الاصطناعي غير مفعّلة."
        }, 503);
      }

      try {
        const result = await env.AI.run(MODEL, {
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...safeMessages
          ],
          max_tokens: 700,
          temperature: 0.6
        });

        if (!result?.response) {
          return json({ error: "لم يصل رد من النموذج." }, 502);
        }

        return json({ answer: result.response });
      } catch {
        return json({
          error: "تعذر تشغيل الذكاء الاصطناعي حالياً."
        }, 502);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "المسار غير موجود." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
