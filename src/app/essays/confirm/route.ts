import { confirmSubscriber } from "@/lib/essays";
import { messagePage } from "../messagePage";

// Double opt-in landing: GET /essays/confirm?token=... flips a pending
// subscriber to confirmed. Idempotent-ish: an already-used/invalid token just
// shows a neutral message rather than erroring.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const ok = token ? await confirmSubscriber(token) : false;
  return messagePage(
    ok ? "You're subscribed" : "Link expired",
    ok
      ? "Thanks — you'll get the next essay by email."
      : "This confirmation link is invalid or already used. Try subscribing again if you still want in."
  );
}
