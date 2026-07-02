# Cinch example: code playground

A tiny web app — write Python or JavaScript, hit **Run**, see the output. Each
run executes in a disposable **[Cinch](https://cinch.codes)** sandbox.

This is the pattern behind runnable docs, coding courses, and in-product REPLs:
let users execute code without spinning up infrastructure or trusting what they
type. The Cinch API key stays server-side; the browser only sends code and gets
back output.

## Run it

```bash
npm install
cp .env.example .env          # add your CINCH_API_KEY
npm run dev                   # http://localhost:3000
```

## How it works

The browser POSTs `{ code, language }` to a Next.js API route. That route —
server-side, where the key is safe — runs it in Cinch and returns the result:

```ts
// app/api/run/route.ts
import { Sandbox } from "@cinch-codes/pangolin";
const result = await new Sandbox({ apiKey: process.env.CINCH_API_KEY! })
  .run(code, { language });
return NextResponse.json(result);
```

The frontend (`app/page.tsx`) is a simple editor + output console with a
Python/JavaScript toggle.

## Deploy

Works out of the box on Vercel — set `CINCH_API_KEY` as an environment variable
and deploy. (Consider adding per-user rate limits before exposing it publicly,
so it doesn't become an open compute endpoint.)

Learn more at **[cinch.codes](https://cinch.codes)** · [docs](https://cinch.codes/docs)

## License

MIT
