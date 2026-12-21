"use client";

import { editPost } from "@/app/posts/[id]/actions";
import Link from "next/link";
import { FormEvent, useState, useTransition } from "react";

interface EditPostFormProps {
  postId: number;
  defaultTitle: string;
  defaultDescription: string;
}

export default function EditPostForm({
  postId,
  defaultTitle,
  defaultDescription,
}: EditPostFormProps) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await editPost(postId, formData);
      if (result?.error) {
        setErrorMessage(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-xs text-neutral-400">
          제목
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={defaultTitle}
          required
          className="rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-400"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-xs text-neutral-400">
          내용
        </label>
        <textarea
          id="description"
          name="description"
          rows={6}
          defaultValue={defaultDescription}
          className="rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white focus:outline-none focus:border-neutral-400"
        />
      </div>

      {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}

      <div className="flex items-center gap-2 justify-end">
        <Link
          href={`/posts/${postId}`}
          className="rounded-lg bg-neutral-800 px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-700">
          취소
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-400 disabled:opacity-50 cursor-pointer">
          {isPending ? "저장 중..." : "수정 완료"}
        </button>
      </div>
    </form>
  );
}
