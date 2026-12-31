# Chloe AI deployment

Chloe's website chat is the client. The AI runs in a Cloudflare Worker so the Groq API key is never exposed in public website code.

## Deploy the private AI service

1. Sign in to Cloudflare and open Workers & Pages.
2. Create a Worker named `elham-chloe-ai`.
3. Deploy the contents of `chloe-worker.js` (or connect this repository and use `wrangler.toml`).
4. In the Worker settings, add a secret named `GROQ_API_KEY` with the Groq API key. Do not put the key in GitHub or the website.
5. Deploy the Worker and copy its public URL. The chat endpoint is that URL plus `/chat`.

## Connect the website

In `index.html`, replace the `CHLOE_API_URL` value with the deployed Worker URL ending in `/chat`. Commit the change and allow GitHub Pages to publish.

## Test

Open the live ELHAM STUDIOS site, launch Chloe and answer her questions. Confirm that she asks one question at a time and adapts to the answers. Test the enquiry form only with an address you control.

## Security notes

- Keep `GROQ_API_KEY` as a Worker secret only.
- Do not paste secrets into `index.html`, GitHub commits, screenshots or chat messages.
- The Worker accepts only POST requests and limits the conversation to 16 messages.
- The website's contact form sends the conversation to ELHAM only after the visitor submits their name and email.
