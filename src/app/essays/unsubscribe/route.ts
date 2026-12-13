import { unsubscribe } from "@/lib/essays";
import { messagePage } from "../messagePage";

// GET /essays/unsubscribe?token=... removes a subscriber. One-click from the
// footer of every essay email (and the List-Unsubscribe header).
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const ok = token ? await unsubscribe(token) : false;
  return messagePage(
    ok ? "Unsubscribed" : "Already unsubscribed",
    ok
      ? "You won't get any more essay emails. No hard feelings."
      : "This link is invalid or you're already off the list."
  );
}
