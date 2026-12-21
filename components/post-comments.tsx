// components/post-comments.tsx
"use client";

import { createComment } from "@/app/posts/[id]/actions";
import { formatToTimeAgo } from "@/lib/utils";
import Image from "next/image";
import { FormEvent, useOptimistic, useState, useTransition } from "react";

export interface CommentItem {
  id: number;
  payload: string;
  created_at: Date | string;
  user: {
    username: string;
    avatar: string | null;
  };
  pending?: boolean;
}

interface PostCommentsProps {
  postId: number;
  initialComments: CommentItem[];
  currentUser: {
    username: string;
    avatar: string | null;
  } | null;
}

export default function PostComments({
  postId,
  initialComments,
  currentUser,
}: PostCommentsProps) {
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [payload, setPayload] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticComments, addOptimisticComment] = useOptimistic<CommentItem[], string>(
    comments,
    (prevComments, newText) => [
      ...prevComments,
      {
        id: -Date.now(),
        payload: newText,
        created_at: new Date().toISOString(),
        user: {
          username: currentUser?.username ?? "나",
          avatar: currentUser?.avatar ?? null,
        },
        pending: true,
      },
    ],
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const text = payload.trim();
    if (!text) return;

    setErrorMessage(null);
    setPayload("");

    startTransition(async () => {
      addOptimisticComment(text);
      const result = await createComment(postId, text);

      if (result?.error) {
        setErrorMessage(result.error);
        setPayload(text);
        return;
      }

      if (result?.comment) {
        setComments((prev) => [...prev, result.comment]);
      }
    });
  };

  return (
    <div className="mt-8 border-t border-neutral-800 pt-6">
      <h3 className="text-base font-semibold mb-4">댓글 ({optimisticComments.length})</h3>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          placeholder={
            currentUser ? "댓글을 남겨보세요..." : "로그인 후 댓글을 작성할 수 있습니다."
          }
          disabled={!currentUser || isPending}
          className="flex-1 rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-neutral-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!currentUser || isPending || !payload.trim()}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-400 disabled:opacity-40 cursor-pointer">
          등록
        </button>
      </form>

      {errorMessage && <p className="text-xs text-red-400 mb-4">{errorMessage}</p>}

      <ul className="flex flex-col gap-4">
        {optimisticComments.map((comment) => (
          <li
            key={comment.id}
            className={`flex items-start gap-3 rounded-lg bg-neutral-900/70 p-3 ${
              comment.pending ? "opacity-60" : "opacity-100"
            }`}>
            {Boolean(comment.user.avatar) ? (
              <Image
                src={comment.user.avatar!}
                alt={comment.user.username}
                width={28}
                height={28}
                className="size-7 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="size-7 rounded-full bg-neutral-700 flex items-center justify-center text-xs font-semibold shrink-0">
                {comment.user.username.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                <span className="font-semibold text-neutral-200">
                  {comment.user.username}
                </span>
                <span>
                  {comment.pending
                    ? "등록 중..."
                    : formatToTimeAgo(comment.created_at.toString())}
                </span>
              </div>
              <p className="text-sm text-neutral-100 break-words">{comment.payload}</p>
            </div>
          </li>
        ))}
        {optimisticComments.length === 0 && (
          <li className="text-sm text-neutral-500">아직 댓글이 없습니다.</li>
        )}
      </ul>
    </div>
  );
}
