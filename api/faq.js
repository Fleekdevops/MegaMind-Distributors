// Cloudflare Pages Function: GET /api/faq
// Returns the questions and answers saved from the "Ask us" box.
export async function onRequestGet({ env }) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" };
  if (!env.FAQ_KV) return new Response("[]", { status: 200, headers });
  try {
    let list = [];
    try { list = JSON.parse((await env.FAQ_KV.get("faq")) || "[]"); } catch (e) { list = []; }
    list = list
      .filter((x) => x && typeof x.q === "string" && typeof x.a === "string")
      .map((x) => ({ q: x.q, a: x.a }));
    return new Response(JSON.stringify(list), { status: 200, headers });
  } catch (e) {
    return new Response("[]", { status: 200, headers });
  }
}
