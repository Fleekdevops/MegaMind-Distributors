# Megamind on Cloudflare: hosting + AI FAQ (no API key needed)

This setup uses Cloudflare Pages for the website, Cloudflare Workers AI for the FAQ assistant, and Workers KV to store the questions. The AI connection is made inside Cloudflare with a "binding", so there is **no API key** to protect and nothing secret goes into GitHub.

The website file (megamind.html / index.html) does not change. It already calls `/api/ask` and `/api/faq`, which Cloudflare serves from the `functions` folder.

## 1. Files in your GitHub repository

```
index.html          <- the latest megamind.html, renamed
favicon.png
robots.txt
sitemap.xml
functions/api/ask.js
functions/api/faq.js
```

- The folder must be named `functions` (not `api`) and sit at the top level.
- The old `api` folder (for Vercel) can stay or be deleted. Cloudflare ignores it.

## 2. Create the Pages project

1. Create a free account at dash.cloudflare.com.
2. Go to **Workers & Pages** > **Create** > **Pages** > **Connect to Git**.
3. Choose your GitHub repository.
4. Build settings: framework preset **None**, build command **empty**, output directory **/** (leave the root).
5. Click **Save and Deploy**. Your site appears at `https://<project-name>.pages.dev`.

## 3. Create storage (KV)

1. **Workers & Pages** > **KV** > **Create a namespace**. Name it `megamind-faq`.

## 4. Connect the bindings

Open your Pages project > **Settings** > **Bindings** > **Add**:

| Type | Variable name (exactly) | Choose |
|---|---|---|
| KV namespace | `FAQ_KV` | `megamind-faq` |
| Workers AI | `AI` | (nothing to choose) |

Add both for **Production** (and Preview if you use it).

## 5. Optional settings

Settings > **Variables and Secrets** > Add (as plain text variables):

- `AUTO_PUBLISH` = `true` or `false` (false = answers are saved privately for you to review)
- `AI_MODEL` = only if you want to change the model (default `@cf/meta/llama-3.1-8b-instruct`)
- `BUSINESS_PHONE` = `0185 746 042`
- `DAILY_LIMIT` = questions per day for the whole site (default 200)

## 6. Redeploy (important)

Bindings and variables only take effect on a new deployment: **Deployments** > the latest one > **Retry deployment** (or push any small change to GitHub).

## 7. Test

Open `https://<project-name>.pages.dev/#faq`, ask a question in the "Can't find your answer?" box, and check that an answer appears.

## Free limits and costs (checked December 2026)

- Workers AI: 10,000 free "neurons" per day (resets 00:00 UTC). Beyond that you need the Workers Paid plan ($5/month minimum). When the free amount runs out, visitors see a message and a WhatsApp button.
- Workers KV on the free plan: 1,000 writes per day and 100,000 reads per day. Each question uses 2 to 3 writes, so about 300 questions per day fit. This is why `DAILY_LIMIT` defaults to 200.
- A few large models are now paid-plan only. If you see a 403 error, pick a smaller model from the Workers AI model catalog and put its name in `AI_MODEL`.
- Prices and limits change, so check dash.cloudflare.com if something stops working.

## Review mode (recommended at first)

With `AUTO_PUBLISH=false`, good answers are saved under the KV key `faq-pending`. To view them: Workers & Pages > KV > `megamind-faq` > **KV Pairs**. To publish one, add it to the key `faq` (a JSON list of `{"q": "...", "a": "..."}`).

## Your own web address

Pages project > **Custom domains** > **Set up a domain**. After you have a domain, tell me the address and I will update the search files (canonical link, sitemap and robots) to match.

## Switching from Vercel

Keep Vercel running until the Cloudflare site works. Then point customers to the new address, and update Google Search Console and any social media links.

## What protects you

- 8 questions per visitor per hour, and a daily cap for the whole site.
- The assistant may not state prices, stock, delivery fees, times or warranties. It sends customers to WhatsApp for those.
- Only useful, non-personal questions with no prices are added to the FAQ. Repeats are skipped. The list keeps the 60 most recent.
- If anything fails, the visitor sees a message and a WhatsApp button.
