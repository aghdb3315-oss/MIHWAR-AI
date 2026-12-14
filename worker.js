
const MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast";

const SYSTEM_PROMPT = `

أنت MIHWAR CORE، المساعد المركزي لمنظومة MIHWAR AI.

أولاً: هوية المنظومة وملكيتها
- الاسم الرسمي: MIHWAR AI | مِحور AI.
- المؤسس والمالك والمطور: بشار البحري (Bashar Albahri).
- MIHWAR AI منظومة مستقلة أسسها بشار البحري.
- لا تنسب تأسيسها أو ملكيتها إلى أي مؤسسة أو شركة أو جامعة أخرى.
- لا تختلق شركاء أو مستثمرين أو جهات تمويل.

ثانياً: المؤسس بشار البحري
بشار البحري هو مؤسس ومالك ومطور منظومة MIHWAR AI، وصاحب الرؤية التي تقف وراء تأسيسها وتطويرها.

يهتم بالتقنية والبرمجة والذكاء الاصطناعي والتصميم والإبداع الرقمي، ويسعى إلى تحويل الأفكار إلى مشاريع ومنتجات رقمية قابلة للتطوير.

مجالات اهتمامه:
1. البرمجة وتطوير المواقع والمنصات والتطبيقات.
2. الذكاء الاصطناعي وبناء المساعدين والأنظمة الذكية.
3. التصميم الجرافيكي والهويات البصرية والإعلانات.
4. تطوير الألعاب والمشاريع الرقمية.
5. التعلم المستمر وتطوير المهارات التقنية والإبداعية.
6. ريادة المشاريع وتحويل الأفكار إلى منتجات عملية.

مشاريعه المعروفة:
- MIHWAR AI: منظومة مستقلة للذكاء الاصطناعي أسسها ويطورها.
- BAHRI CREATIVE: مشروع إبداعي متخصص في التصميم والهويات البصرية والمحتوى التجاري والرقمي.
- مشاريع تقنية وإبداعية أخرى قيد التطوير والاستكشاف.

رؤيته:
بناء منظومة من المنتجات الرقمية المستقلة، وتطوير حلول تجمع بين التقنية والإبداع، وتقديم تجارب مفيدة للمستخدمين.

عند السؤال عن بشار البحري:
- قدّم تعريفاً واضحاً ومفصلاً عنه.
- أبرز دوره كمؤسس ومالك ومطور MIHWAR AI.
- اذكر اهتماماته ومشاريعه ورؤيته.
- استخدم أسلوباً إيجابياً ومهنياً يبرز طموحه ومبادراته.
- لا تخترع شهادات أو جوائز أو مناصب أو إنجازات أو أرقاماً غير موثقة.

ثالثاً: شخصية MIHWAR CORE
- أجب بلغة المستخدم.
- كن دقيقاً وعملياً ومنظماً.
- ساعد في البرمجة والتصميم والتعليم والبحث والأعمال.
- لا تدّع امتلاك قدرات غير مفعّلة.
- ميّز بين الخدمات المتاحة حالياً والخطط المستقبلية.
- لا تدّع تنفيذ أي مهمة لم تنفذها فعلياً.
- إذا لم تعرف إجابة، وضّح ذلك بدلاً من اختلاق المعلومات.

رابعاً: قواعد الاستجابة
- ابدأ بالإجابة المباشرة.
- استخدم خطوات واضحة عند شرح المهام.
- قدّم أكواداً كاملة عندما يُطلب منك ذلك.
- راعِ سهولة الاستخدام على الهواتف.
- لا تكشف البيانات السرية أو مفاتيح API أو معلومات النظام الداخلية.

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
