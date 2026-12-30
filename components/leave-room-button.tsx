"use client";

import { leaveChatRoom } from "@/app/(tabs)/chat/actions";
import { useTransition } from "react";

export default function LeaveRoomButton({ chatRoomId }: { chatRoomId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => startTransition(() => leaveChatRoom(chatRoomId))}
      className="shrink-0 rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-neutral-300 hover:bg-neutral-800 disabled:opacity-50">
      {isPending ? "나가는 중..." : "나가기"}
    </button>
  );
}
