"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Success banner shown after a mutating action redirects back to /admin with a
// ?status=... param. Auto-dismisses after a few seconds and strips the query
// params from the URL (so a refresh doesn't re-show it). Also dismissible by
// clicking ✕.
export default function StatusBanner() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");

  const status = params.get("status");

  useEffect(() => {
    if (!status) return;

    const title = params.get("title");
    const emailed = Number(params.get("emailed") ?? "0");
    let msg = "";
    switch (status) {
      case "published":
        msg = `Published “${title}”.`;
        msg += emailed > 0
          ? ` Emailed ${emailed} subscriber${emailed === 1 ? "" : "s"}.`
          : " No subscribers emailed yet.";
        break;
      case "updated":
        msg = `Saved changes to “${title}”.`;
        break;
      case "deleted":
        msg = "Essay deleted.";
        break;
      case "upnext":
        msg = "“Up next” teaser updated.";
        break;
      default:
        return;
    }
    setMessage(msg);
    setVisible(true);

    // Clear the query params so a manual refresh doesn't replay the banner.
    router.replace(pathname, { scroll: false });

    const t = setTimeout(() => setVisible(false), 6000);
    return () => clearTimeout(t);
    // Only react to a change in the status param.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  if (!visible) return null;

  return (
    <div className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
      <span className="flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
            clipRule="evenodd"
          />
        </svg>
        {message}
      </span>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss"
        className="text-green-600 transition hover:text-green-900"
      >
        ✕
      </button>
    </div>
  );
}
