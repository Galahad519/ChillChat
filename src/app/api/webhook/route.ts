import { after, NextResponse, type NextRequest } from "next/server";
import { safeCompareStrings } from "@/lib/auth-node";
import {
  processInstagramWebhookPayload,
  verifyMetaWebhookSignature,
  type MetaWebhookPayload,
} from "@/lib/instagram";

export const dynamic = "force-dynamic";

/**
 * Meta Webhook verification handshake (GET).
 * Checks hub.mode === "subscribe" and hub.verify_token === META_VERIFY_TOKEN,
 * then returns hub.challenge as plain text with HTTP 200.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.META_VERIFY_TOKEN?.trim();

  if (
    mode === "subscribe" &&
    token &&
    challenge &&
    expectedToken &&
    safeCompareStrings(token, expectedToken)
  ) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

/**
 * Meta Webhook event receiver (POST).
 * 1. Verifies X-Hub-Signature-256 against raw body using META_APP_SECRET.
 * 2. Responds immediately with 200 OK to avoid Meta timeouts.
 * 3. Processes the Instagram comments payload asynchronously via Next.js `after()`.
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");

  if (!verifyMetaWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: MetaWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as MetaWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  after(async () => {
    try {
      await processInstagramWebhookPayload(payload);
    } catch (err) {
      console.error("[webhook] Unhandled error processing payload:", err);
    }
  });

  return NextResponse.json({ received: true }, { status: 200 });
}
