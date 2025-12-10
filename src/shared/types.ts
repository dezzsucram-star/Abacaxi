import z from "zod";

// Product schemas
export const ProductSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  category: z.string().nullable(),
  is_available: z.number().int(),
  image_url: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  category: z.string().optional(),
  image_url: z.string().optional(),
});

export const UpdateProductSchema = CreateProductSchema.partial();

// Tab schemas
export const TabSchema = z.object({
  id: z.number(),
  table_number: z.string(),
  customer_name: z.string().nullable(),
  is_open: z.number().int(),
  total: z.number(),
  opened_at: z.string(),
  closed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateTabSchema = z.object({
  table_number: z.string().min(1),
  customer_name: z.string().optional(),
});

// Tab item schemas
export const TabItemSchema = z.object({
  id: z.number(),
  tab_id: z.number(),
  product_id: z.number(),
  quantity: z.number().int().positive(),
  unit_price: z.number(),
  subtotal: z.number(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const TabItemWithProductSchema = TabItemSchema.extend({
  product_name: z.string(),
  product_category: z.string().nullable(),
});

export const AddTabItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
  notes: z.string().optional(),
});

// Types
export type Product = z.infer<typeof ProductSchema>;
export type CreateProduct = z.infer<typeof CreateProductSchema>;
export type UpdateProduct = z.infer<typeof UpdateProductSchema>;

export type Tab = z.infer<typeof TabSchema>;
export type CreateTab = z.infer<typeof CreateTabSchema>;

export type TabItem = z.infer<typeof TabItemSchema>;
export type TabItemWithProduct = z.infer<typeof TabItemWithProductSchema>;
export type AddTabItem = z.infer<typeof AddTabItemSchema>;
