import assert from "node:assert/strict";
import { createPdfReport, emailPlayerReport } from "./report_service.ts";

const approved = { playerId: "p-7", email: "player@example.com", assetCount: 3, liveEvent: "night-race", moderationQueue: [{ id: "m-1", status: "cleared" as const }] };
assert.match(createPdfReport(approved), /assets=3/);
await assert.rejects(() => emailPlayerReport({ ...approved, moderationQueue: [{ id: "m-2", status: "open" }] }), /waits for moderation review/);
console.log("report decision test passed");
