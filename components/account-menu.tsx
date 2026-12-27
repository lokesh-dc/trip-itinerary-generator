"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { signOut } from "@/actions/auth";

type AccountMenuProps = {
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
};

export default function AccountMenu({ name, email, avatarUrl }: AccountMenuProps) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [error, submitSignOut, signingOut] = useActionState<string | null>(signOut, null);
  const avatarLabel = name ?? email ?? "Wayfarer";
  const initials = avatarLabel.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();

  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      const menu = disclosure.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, []);

  return (
    <details
      ref={disclosure}
      className="relative shrink-0"
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          trigger.current?.focus();
        }
      }}
    >
      <summary
        ref={trigger}
        aria-label="Your account"
        className="grid size-11 list-none cursor-pointer place-items-center overflow-hidden rounded-full border border-line bg-travel-tint text-sm font-bold text-brand hover:border-brand [&::-webkit-details-marker]:hidden"
      >
        {avatarUrl && avatarUrl !== failedAvatarUrl ? (
          <Image src={avatarUrl} alt="" width={44} height={44} unoptimized referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailedAvatarUrl(avatarUrl)} />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
      </summary>
      <div className="absolute right-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2.25rem)] rounded-xl border border-line bg-paper p-2 text-sm shadow-lg">
        <div className="border-b border-line px-3 py-2.5">
          <p className="break-words font-semibold text-ink">{name ?? "Your profile"}</p>
          {email && <p className="mt-0.5 break-all text-ink-2">{email}</p>}
        </div>
        <Link href="/#how-it-works" className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-brand hover:bg-travel-tint sm:hidden" onClick={() => {
          if (disclosure.current) disclosure.current.open = false;
        }}>
          How it works
        </Link>
        <form action={submitSignOut}>
          <button type="submit" disabled={signingOut} className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left font-semibold text-brand hover:bg-travel-tint disabled:opacity-50">
            <LogOut size={16} aria-hidden="true" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
          {error && <p role="alert" className="px-3 pb-2 text-xs text-red-700">{error}</p>}
        </form>
      </div>
    </details>
  );
}
