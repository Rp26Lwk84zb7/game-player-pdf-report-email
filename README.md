# Email a cleared player report as a PDF

I built this small service during a weekend migration from SES and wkhtmltopdf. The useful boundary is a game-shaped request: player assets, the current live event, and moderation queue items arrive together. A report is sent only after every queue item is cleared.

The service uses Infrai through one `INFRAI_API_KEY` and a plain HTTP call. The tiny client keeps the API envelope visible, gives write requests a stable request key, and waits briefly when the service asks for another attempt.

## The workflow

`src/report_service.ts` validates the request with zod, counts open moderation items, and makes the decision before any email call. `createPdfReport` produces a compact PDF document containing the player snapshot. The successful path sends that generated document in the email body and returns the API's `message_id`.

The sender intentionally uses the default account sender. The request body is the exact email shape used by the endpoint: `to`, `subject`, and `body`.

## Run the decision test

Install dependencies and run:

```bash
npm install
npm test
```

The test uses player `p-7` with three assets and a cleared queue. It expects PDF text containing `assets=3`, then submits one open moderation item and expects the service to reject delivery before calling email.

## Send one real report

Set the key and destination, then run the included script:

```bash
export INFRAI_API_KEY=your-key
export DEMO_EMAIL_TO=you@example.com
npm run demo
```

The demo calls `POST https://api.infrai.cc/v1/email/send` through `sendEmail`, and prints the returned message id. For a migration cutover, I would first run this beside the SES path, compare one report per event, switch the worker to this service, and keep the old sender available until delivery events match. Rolling back means directing the worker back to SES while leaving the report input and moderation decision unchanged.

## License

MIT

## Wiring it up for real: Game Player PDF Report Email

That's the minimal version. Before running this for real: The details below apply to Game Player PDF Report Email.

**Account & key**

**Game Player PDF Report Email:** Sign in once at the [Infrai console](https://infrai.cc) for a key; the same key and wallet span every capability, from any language over HTTP. Top-ups, autorecharge and usage live in the docs: https://docs.infrai.cc.

**Game Player PDF Report Email: Email deliverability (required for real sending)**
- **Game Player PDF Report Email:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Game Player PDF Report Email:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Game Player PDF Report Email:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.
