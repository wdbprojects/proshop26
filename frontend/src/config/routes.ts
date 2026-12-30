export const routes = {
  home: "/",
  /* DASHBOARD */
  dashboard: "/dashboard",
  admin: "/dashboard/admin",
  createProduct: "/dashboard/admin/create-product",
  editProduct: (id: string) => {
    return `/dashboard/admin/edit-product/${id}`;
  },
  profile: "/dashboard/profile",
  orders: "/dashboard/orders",
  orderItem: (id: string) => {
    return `/dashboard/orders/${id}`;
  },
  addresses: "/dashboard/addresses",
  adminCategories: "/dashboard/admin/categories",
  adminUsers: "/dashboard/admin/users",
  wishlist: "/dashboard/wishlist",
  adminBusDestinations: "/dashboard/admin/bus-destinations",
  heroSlides: "/dashboard/anuncios",

  /* AUTH */
  login: "/auth/login",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  verifyEmail: "/auth/verify-email",
  /* ECOMMERCE */
  catalog: "/catalogo",
  // products: "/products",
  productDetails: (slug: string) => {
    return `/catalogo/${slug}`;
  },
  cart: "/cart",
  checkout: "/checkout",
  // BUSINESS
  terms: "/terminos",
  privacy: "/privacidad",
  about: "/acerca-de",
};
