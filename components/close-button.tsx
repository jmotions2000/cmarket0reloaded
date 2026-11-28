"use client";

import { XMarkIcon } from "@heroicons/react/24/solid";
import { useRouter } from "next/navigation";

export default function CloseButton() {
  const router = useRouter();

  const onCloseClick = () => {
    router.back();
  };

  return (
    <button
      type="button"
      onClick={onCloseClick}
      className="absolute right-5 top-5 text-neutral-200 hover:text-white cursor-pointer"
      aria-label="Close modal">
      <XMarkIcon className="size-10" />
    </button>
  );
}
