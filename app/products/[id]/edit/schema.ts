import { z } from "zod";

export const productEditSchema = z.object({
  id: z.coerce.number().int().positive(),
  photo: z.string({
    message: "Photo is required",
  }),
  title: z
    .string({
      message: "title is required",
    })
    .min(2, "Title must be at least 2 characters")
    .max(50, "Title must be at most 50 characters"),
  price: z.coerce
    .number({
      message: "Price is required",
    })
    .min(1, "Price must be at least 1"),

  description: z.string({
    message: "Description is required",
  }),
});

export type ProductEditType = z.infer<typeof productEditSchema>;
