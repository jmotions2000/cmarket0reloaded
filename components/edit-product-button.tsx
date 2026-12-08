import Link from "next/link";

interface EditProductButtonProps {
  productId: number;
}

export default function EditProductButton({ productId }: EditProductButtonProps) {
  return (
    <Link
      href={`/products/${productId}/edit`}
      className="bg-neutral-600 px-5 py-2.5 rounded-md text-white font-semibold hover:bg-neutral-500 transition-colors">
      Edit
    </Link>
  );
}
