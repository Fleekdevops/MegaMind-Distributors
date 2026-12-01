// Vercel serverless function: GET /api/faq
// Returns the list of questions and answers saved from the "Ask us" box.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const FAQ_KEY = "megamind:faq";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  if (!URL_ || !TOKEN) return res.status(200).json([]);
  try {
    const r = await fetch(URL_, {
      method: "POST",
      headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify(["GET", FAQ_KEY]),
    });
    const j = await r.json();
    let list = [];
    try { list = JSON.parse(j.result || "[]"); } catch (e) { list = []; }
    list = list
      .filter((x) => x && typeof x.q === "string" && typeof x.a === "string")
      .map((x) => ({ q: x.q, a: x.a }));
    return res.status(200).json(list);
  } catch (e) {
    return res.status(200).json([]);
  }
};
