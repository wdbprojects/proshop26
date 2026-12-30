import z from "zod";
import { ChannelData } from "stream-chat";
import { formatNumberWithDecimal } from "../lib/utils";
import { richTextLength } from "@/lib/rich-text";

export const currency = z
  .string()
  .refine(
    (value) => /^\d+(\.\d{2})?$/.test(formatNumberWithDecimal(Number(value))),
    { message: "Price must have exactly two decimal places" },
  );

/* CATEGORY SCHEMAS */
export const categorySchema = z.object({
  name: z
    .string()
    .min(3, { message: "El nombre debe tener al menos 3 caracteres" }),
  slug: z
    .string()
    .min(3, { message: "El slug debe tener al menos 3 caracteres" }),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  displayOrder: z.coerce.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
});
export type CategorySchemaType = z.infer<typeof categorySchema> & {
  id: string;
  createdAt: Date;
  coverImage?: string | null;
};
export type CategoriesResponse = { categories: CategorySchemaType[] };

/* PRODUCT IMAGE SCHEMAS */
/* Mirrors the backend's product.validators.ts exactly - both sides need to agree on this shape, since a mismatch here means the form validates locally then gets rejected by the API. */
const newProductImageSchema = z.object({
  url: z.url(),
  imageKitFileId: z.string().min(1),
  alt: z.string().optional(),
});
/* Update-only: an `id` present means "existing product_images row - keep it, maybe reorder it.". No `id` means "new upload, insert it.". Every entry still needs imageKitFileId, including kept ones - that's why ProductImageType (below) has to carry it through from the GET response. */
const existingProductImageSchema = newProductImageSchema.extend({
  id: z.uuid().optional(),
});
const slugSchema = z
  .string()
  .min(3, { message: "El slug debe tener al menos 3 caracteres" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "El slug solo admite minúsculas, números y guiones",
  });

/* PRODUCT SCHEMAS */
export const productCreateSchema = z.object({
  name: z
    .string()
    .min(3, { message: "El nombre debe tener al menos 3 caracteres" }),
  slug: slugSchema,
  categoryId: z.uuid({ message: "La categoría es obligatoria" }),
  brand: z.string().min(1, { message: "La marca es obligatoria" }),
  description: z
    .string()
    .min(10, { message: "La descripción debe tener al menos 10 caracteres" }),
  longDescription: z.string().refine((value) => richTextLength(value) >= 10, {
    message: "La descripción completa debe tener al menos 10 caracteres",
  }),
  stock: z.coerce.number().int().nonnegative({
    message: "Las existencias deben ser 0 ó un número entero positivo",
  }),
  isFeatured: z.boolean(),
  priceCents: z.number().int().positive(),
  currency: z.string().min(1).default("bob"),
  active: z.boolean(),
  onlineDiscountPercent: z.number().int().min(0).max(80).nullable(),
  images: z
    .array(newProductImageSchema)
    .min(1, { message: "Se require al menos una imagen" }),
});

export type ProductCreateSchemaType = z.infer<typeof productCreateSchema> & {
  id: string;
  rating: number;
  numReviews: number;
  createdAt: Date;
};

/* Deliberately NOT productCreateSchema.partial() - currency has a .default(...), and in a .partial() that default still fires on an absent key, so an update omitting currency would silently reset it to "bob". Defined from scratch instead, so an omitted field really means "leave it alone". Matches the same fix already applied on the backend. */
export const productUpdateSchema = z.object({
  name: z.string().min(3).optional(),
  slug: slugSchema.optional(),
  categoryId: z.uuid({ message: "Invalid category" }).optional(),
  brand: z.string().min(1).optional(),
  description: z.string().min(10).optional(),
  longDescription: z.string().min(10).optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  priceCents: z.number().int().positive().optional(),
  currency: z.string().min(1).optional(),
  isFeatured: z.boolean().optional(),
  active: z.boolean().optional(),
  images: z.array(existingProductImageSchema).min(1).optional(),
});
export type ProductUpdateSchemaType = z.infer<typeof productUpdateSchema>;

/* Shape of a product as returned by GET endpoints (list, detail, cart, etc.) - `category` and `images` are hydrated relations, not raw create-payload fields, so this is NOT the same shape the admin create/update form submits (ProductCreateSchemaType above, which uses categoryId - a plain uuid). Components rendering fetched products (catalog-product-card.tsx and similar) should use this type instead. */

export type ProductImageType = {
  id: string;
  url: string;
  /* required on every image the API returns - needed to round-trip an existing image back into an update payload, where it's a required field even on images that aren't changing. */
  imageKitFileId: string | null;
  alt: string | null;
  isPrimary: boolean;
  order: number;
};

export type ProductType = Omit<
  ProductCreateSchemaType,
  "categoryId" | "images"
> & {
  rating: string; // numeric(3, 2) arrives as a string; convert with Number() at the point of use
  category: CategorySchemaType;
  images: ProductImageType[];
};

export type ExtendedChannelData = ChannelData & {
  name: string;
};

/* CART SCHEMAS */
export const addCartItemSchema = z.object({
  productId: z.string().min(1, { message: "Product ID is required" }),
  quantity: z
    .number()
    .int()
    .nonnegative({ message: "Quantity must be zero or more" }),
});
export type AddCartItemsSchemaType = z.infer<typeof addCartItemSchema>;

export const updateCartItemsSchema = z.object({
  cartItemId: z.string().min(1, { message: "Cart Item ID is required" }),
  quantity: z
    .number()
    .int()
    .nonnegative({ message: "Quantity must be zero or more" }),
});
export type UpdateCartItemsSchemaType = z.infer<typeof updateCartItemsSchema>;

export const cartItemsSchema = z.object({
  id: z.string(),
  productId: z.string(),
  name: z.string(),
  slug: z.string(),
  image: z.string(),
  quantity: z.number().int().nonnegative(),
  price: z.number().int().nonnegative(),
});
export type CartItemsSchemaType = z.infer<typeof cartItemsSchema>;

export const insertCartSchema = z.object({
  sessionCartId: z.string().min(1).optional(),
  userId: z.string().optional().nullable(),
});
export type InsertCartSchemaType = z.infer<typeof insertCartSchema>;

export type ProductFormData = Omit<ProductCreateSchemaType, "images"> & {
  images: ProductImageType[];
};

/*  CHECK TO REMOVE LATER */
export type OrderDetailsResponse = {
  items: IOrderItem[];
  singleOrder: Omit<IOrder, "previewItems">;
  canRate: boolean;
  documents: IOrderDocument[];
  events: IOrderEvent[];
  customer: { name: string; email: string } | null;
};

export type ImageKitAuthResponse = {
  publicKey: string;
  token: string;
  expire: number;
};

export type ImageKitAuthenticatorType = {
  signature: string;
  expire: number;
  token: string;
  publicKey: string;
};

export type FulfillmentStatus =
  | "unfulfilled"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface IOrder {
  id: string;
  userId: string;
  providerCheckoutId: string | null;
  providerOrderId: string | null;
  previewItems: IOrderPreview[];
  status: string;
  totalCents: number;
  currency: string;
  updatedAt: string;
  createdAt: string;
  fulfillmentStatus: FulfillmentStatus;
  trackingNumber: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  shipFullName: string | null;
  shipPhone: string | null;
  shipCity: string | null;
  shipZone: string | null;
  shipStreet: string | null;
  shipReference: string | null;
  shipLatitude: number | null;
  shipLongitude: number | null;
  shipMethod: DeliveryMethod;
  shipLocality: string | null;
  shipDistanceKm: number | null;
  shipBusCarrier: string | null;
  shipBusTerminal: string | null;
  shipReceiverName: string | null;
  shipReceiverCi: string | null;
  shipCourierName: string | null;
  shipCourierPhone: string | null;
  shipTrackingUrl: string | null;
  shipFeeQuoteCents: number | null;
}

export type IOrderProducts = Pick<
  ProductType,
  "id" | "name" | "slug" | "currency" | "priceCents" | "images" | "category"
>;

export interface IOrderItem {
  id: string;
  product: IOrderProducts;
  quantity: number;
  unitPriceCents: number;
  myRating: number | null;
}
export interface IOrderPreview {
  imageUrl: string | null;
  name: string;
  quantity: number;
  slug: string;
}

export interface IProducts {
  active: boolean;
  category: string;
  createdAt: string;
  currency: string;
  description: string;
  id: string;
  images: imagesType[];
  name: string;
  price: number;
  priceCents: number;
  slug: string;
}

export type imagesType = {
  id: string;
  url: string;
};

export type OrderDetailsReponse = {
  items: IOrderItem[];
  singleOrder: Omit<IOrder, "previewItems">;
  canRate: boolean;
};

export type RateProductResponse = {
  rating: number;
  product: { rating: string; numReviews: number };
};

export type UserRole = "customer" | "support" | "admin";

export type ProfileResponse = {
  profile: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    role: UserRole;
    createdAt: string;
  };
  providers: string[];
};

export interface IAddress {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  city: string;
  zone: string | null;
  street: string | null;
  reference: string | null;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  locality: string | null;
}

export type AddressesResponse = {
  addresses: IAddress[];
  maxAddresses: number;
};

export type PaymentStatus = "pending" | "paid" | "failed";

export interface IManagedOrder {
  id: string;
  status: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  totalCents: number;
  currency: string;
  createdAt: string;
  shipFullName: string | null;
  shipCity: string | null;
  customerName: string;
  customerEmail: string;
  shipReceiverName: string | null;
  shipMethod: DeliveryMethod;
  shipLocality: string | null;
  shipDistanceKm: number | null;
}

export type OrdersResponse = {
  orders: IOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ManagedOrdersResponse = {
  orders: IManagedOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
export type OrdersSummary = { unfulfilled: number; processing: number };

export interface IAdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  active: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}
export type AdminCategoriesResponse = { categories: IAdminCategory[] };

export interface IAdminUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  banned: boolean | null;
  banReason: string | null;
  createdAt: string;
  orderCount: number;
}

export type AdminUsersResponse = {
  users: IAdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type PaymentMethod = "qr" | "card";
export type CheckoutMethods = { card: boolean; qr: boolean };

export type QrCheckoutData = {
  qrId: string;
  qrImage: string;
  expiresAt: string;
  totalCents: number;
  currency: string;
};

export type QrStatusResponse =
  | {
      status: "pending";
      qrImage: string | null;
      expiresAt: string | null;
      totalCents: number;
      currency: string;
    }
  | { status: "paid"; orderId: string | null }
  | { status: "expired" }
  | { status: "error" };

// WISHLIST
export type WishlistResponse = { products: ProductType[] };
export type WishlistIdsResponse = { ids: string[] };

export type DeliveryMethod = "local" | "bus" | "pickup";

export interface IBusDestination {
  id: string;
  carrier: string;
  department: string;
  city: string;
  terminal: string;
  notes: string | null;
}

export type DeliveryOptions = {
  local: {
    department: string;
    localities: string[];
    center: { lat: number; lng: number };
    radiusKm: number;
  };
  pickup: { days: string; hours: string; address: string } | null;
  bus: { destinations: IBusDestination[] };
};

export type OrderDocumentKind = "bus_receipt" | "delivery_proof";

export interface IOrderDocument {
  id: string;
  kind: OrderDocumentKind;
  createdAt: string;
  url: string | null;
}
export interface IOrderEvent {
  id: string;
  type: "status" | "dispatch" | "document";
  toStatus: FulfillmentStatus | null;
  note: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface IAdminBusDestination extends IBusDestination {
  active: boolean;
}
export type AdminBusDestinationsResponse = {
  destinations: IAdminBusDestination[];
};

// HERO SLIDES
export interface IHeroSlideAdmin {
  id: string;
  productId: string | null;
  categoryId: string | null;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  imageUrl: string | null;
  imageKitFileId: string | null;
  sortOrder: number;
  active: boolean;
  startsAt: string | null;
  endsAt: string | null;
  product: {
    name: string;
    slug: string;
    active: boolean;
    stock: number;
    images: { url: string }[];
  } | null;
  category: { name: string; slug: string; active: boolean } | null;
}
export type ManagedHeroSlidesResponse = {
  slides: IHeroSlideAdmin[];
  maxActive: number;
};

export interface IHeroSlide {
  id: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  image: string | null;
  target: { type: "product" | "category"; slug: string };
  product: {
    name: string;
    priceCents: number;
    currency: string;
    onlineDiscountPercent: number | null;
  } | null;
}
