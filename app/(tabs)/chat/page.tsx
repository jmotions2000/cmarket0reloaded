import db from "@/lib/db";
import getSession from "@/lib/session";
import { formatToTimeAgo } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import LeaveRoomButton from "@/components/leave-room-button"; // 아래 클라이언트 버튼

export default async function ChatListPage() {
  const session = await getSession();
  if (!session.id) redirect("/login");

  const rooms = await db.chatRoom.findMany({
    where: {
      users: { some: { id: session.id } },
      members: { some: { userId: session.id, leftAt: null } },
    },
    include: {
      users: {
        where: { id: { not: session.id } },
        select: { id: true, username: true, avatar: true },
      },
      members: {
        where: { userId: session.id },
        select: { lastReadAt: true },
      },
      messages: {
        orderBy: { created_at: "desc" },
        take: 1,
        select: { payload: true, created_at: true, userId: true },
      },
    },
    orderBy: { updated_at: "desc" },
  });
  const roomsWithUnread = await Promise.all(
    rooms.map(async (room) => {
      const myLastReadAt = room.members[0]?.lastReadAt;

      const unreadCount = await db.message.count({
        where: {
          chatRoomId: room.id,
          userId: { not: session.id },
          ...(myLastReadAt ? { created_at: { gt: myLastReadAt } } : {}),
        },
      });

      return { ...room, unreadCount };
    }),
  );
  return (
    <div className="flex flex-col divide-y divide-neutral-800 p-4 pb-24">
      {roomsWithUnread.map((room) => {
        const partner = room.users[0];
        const lastMsg = room.messages[0];

        return (
          <div key={room.id} className="flex items-center justify-between gap-3 py-3">
            <Link
              href={`/chats/${room.id}`}
              className="flex min-w-0 flex-1 items-center gap-3">
              {partner?.avatar ? (
                <Image
                  src={partner.avatar}
                  alt={partner.username}
                  width={48}
                  height={48}
                  className="size-12 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-700 text-sm font-semibold">
                  {partner?.username?.[0] ?? "?"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">
                    {partner?.username ?? "알 수 없음"}
                  </span>
                  {lastMsg && (
                    <span className="shrink-0 text-xs text-neutral-400">
                      {formatToTimeAgo(lastMsg.created_at.toString())}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm text-neutral-400">
                    {lastMsg?.payload ?? "아직 메시지가 없습니다."}
                  </p>
                  {room.unreadCount > 0 && (
                    <span className="shrink-0 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-semibold text-white">
                      {room.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </Link>

            <LeaveRoomButton chatRoomId={room.id} />
          </div>
        );
      })}
    </div>
  );
}
