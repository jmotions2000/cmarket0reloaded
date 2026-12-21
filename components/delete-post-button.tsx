"use client";

import { deletePost } from "@/app/posts/[id]/actions";
import { useTransition } from "react";

interface DeletePostButtonProps {
  postId: number;
}

export default function DeletePostButton({ postId }: DeletePostButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const ok = window.confirm(
      "게시글을 삭제하시겠습니까? 달린 댓글과 좋아요도 함께 삭제됩니다.",
    );
    if (!ok) return;

    startTransition(async () => {
      const result = await deletePost(postId);
      if (result?.error) {
        alert(result.error);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="rounded-lg bg-red-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer">
      {isPending ? "삭제 중..." : "삭제"}
    </button>
  );
}
