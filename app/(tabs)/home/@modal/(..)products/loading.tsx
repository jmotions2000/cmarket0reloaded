import { PhotoIcon } from "@heroicons/react/24/solid";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-w-screen-sm w-full rounded-md bg-neutral-800 p-5 text-neutral-100 animate-pulse flex flex-col gap-5">
        <div className="aspect-square border-neutral-700 text-neutral-700 border-4 border-dashed rounded-md flex justify-center items-center">
          <PhotoIcon className="h-28" />
        </div>
        <div className="flex gap-2 items-center">
          <div className="size-10 rounded-full bg-neutral-700" />
          <div className="flex flex-col gap-1">
            <div className="h-5 w-40 rounded-md bg-neutral-700" />
            <div className="h-5 w-20 rounded-md bg-neutral-700" />
          </div>
        </div>
        <div className="h-10 w-full rounded-md bg-neutral-700" />
      </div>
    </div>
  );
}
