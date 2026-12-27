export async function onRequest(context) {
  const { request, env } = context;
  const path = new URL(request.url).pathname.replace(/^\/api\/?/, "");
  const allowed = ["products", "orders"];
  if (!allowed.includes(path)) return json({ ok: false, message: "Not found" }, 404);
  if (!env.GAS_URL || !env.API_SECRET) return json({ ok: false, message: "API is not configured" }, 503);

  try {
    let upstream;
    if (request.method === "GET" && path === "products") {
      upstream = await fetch(`${env.GAS_URL}?key=${encodeURIComponent(env.API_SECRET)}`, {
        method: "GET",
        headers: { "X-Store-Secret": env.API_SECRET }
      });
    } else if (request.method === "POST" && path === "orders") {
      const body = await request.json();
      upstream = await fetch(`${env.GAS_URL}?key=${encodeURIComponent(env.API_SECRET)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Store-Secret": env.API_SECRET },
        body: JSON.stringify({ action: "createOrder", order: body })
      });
    } else {
      return json({ ok: false, message: "Method not allowed" }, 405);
    }
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.ok ? 200 : upstream.status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": path === "products" ? "public, max-age=60" : "no-store" }
    });
  } catch (_) {
    return json({ ok: false, message: "تعذر الاتصال بخدمة المتجر" }, 502);
  }
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}