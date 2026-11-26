import { z } from "zod";
import { sendEmail } from "./infrai_email.ts";

export const reportRequest = z.object({
  playerId: z.string().min(1),
  email: z.string().email(),
  assetCount: z.number().int().nonnegative(),
  liveEvent: z.string().min(1),
  moderationQueue: z.array(z.object({ id: z.string(), status: z.enum(["open", "cleared"]) })),
});
export type ReportRequest = z.infer<typeof reportRequest>;

export function createPdfReport(input: ReportRequest): string {
  const openItems = input.moderationQueue.filter((item) => item.status === "open").length;
  return `%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%% player=${input.playerId}; assets=${input.assetCount}; event=${input.liveEvent}; open_queue=${openItems}\n%%EOF`;
}

export async function emailPlayerReport(raw: unknown): Promise<{ message_id: string; openItems: number }> {
  const input = reportRequest.parse(raw);
  const openItems = input.moderationQueue.filter((item) => item.status === "open").length;
  if (openItems > 0) throw new Error("Report waits for moderation review");
  const pdf = createPdfReport(input);
  const result = await sendEmail({
    to: input.email,
    subject: `Player report for ${input.playerId}`,
    body: `Your generated PDF report is ready.\n\n${pdf}`,
  }, `player-report-${input.playerId}-${input.liveEvent}`);
  return { message_id: result.message_id, openItems };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const email = process.env.DEMO_EMAIL_TO;
  if (!email) throw new Error("DEMO_EMAIL_TO is required");
  const result = await emailPlayerReport({ playerId: "player-42", email, assetCount: 12, liveEvent: "summer-arena", moderationQueue: [{ id: "review-1", status: "cleared" }] });
  console.log(`sent PDF report ${result.message_id} with ${result.openItems} open moderation items`);
}
