# Megamind AI FAQ: setup on Vercel

The site has an "Ask us" box under the FAQ. It talks to two small server files in the `api` folder.
Your OpenAI key stays on the server (Vercel). It is never placed in the HTML.

## Folder layout (project root)

```
index.html          <- the updated megamind.html (renamed)
favicon.png
robots.txt
sitemap.xml
api/ask.js
api/faq.js
```

## Steps

1. **Get an OpenAI API key** at platform.openai.com. In Billing, set a monthly spending limit (for example $5 to $10) so costs can never run away.
2. **Add storage:** Vercel dashboard > your project > Storage > Marketplace > **Upstash Redis** > create a free database and connect it to the project. This adds `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for you. The saved FAQ answers and the rate limits live here.
3. **Add environment variables:** Project > Settings > Environment Variables:
   - `OPENAI_API_KEY` = your key (mark it as Sensitive)
   - `OPENAI_MODEL` = optional, default is `gpt-4o-mini`
   - `AUTO_PUBLISH` = `true` (good answers go straight into the public FAQ) or `false` (answers are saved privately for you to review)
4. **Redeploy** (push the files to GitHub if Vercel is connected, or run `vercel --prod`).
5. **Test:** open the FAQ page, ask a question, and check that an answer appears.

## What protects you

- Max 8 questions per visitor per hour and 300 per day for the whole site (set `DAILY_LIMIT` to change).
- The assistant may not state prices, stock, delivery fees, times or warranties. It sends customers to WhatsApp for those.
- Only questions that are on-topic, useful to many customers, with no personal details and no prices are added to the FAQ. Repeats are skipped. The list keeps the 60 most recent.
- If anything fails, the visitor sees a message and a WhatsApp button instead.

## Review mode (recommended at first)

Set `AUTO_PUBLISH=false`. Answers are then saved under the Redis key `megamind:faq:pending`. To publish one, add it to `megamind:faq` (Upstash console > Data Browser). Ask me and I can build a small approve page.

## Never

- Paste the OpenAI key into the HTML, into a chat, or into GitHub. If it is ever exposed, delete it in the OpenAI dashboard and make a new one.
