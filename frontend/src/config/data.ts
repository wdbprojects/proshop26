import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/config/type-schemas";

import { routes } from "@/config/routes";
import {
  CreditCardIcon,
  HeadphonesIcon,
  TruckIcon,
  BoxesIcon,
  Gauge,
  PackageIcon,
  UserIcon,
  MapPinIcon,
  TagsIcon,
  UsersIcon,
  HeartIcon,
  BadgePercentIcon,
  BusIcon,
  ImagesIcon,
} from "lucide-react";
import { ONLINE_DISCOUNT_PERCENT } from "./store";

export type DashboardNavItem = {
  id: string;
  title: string;
  url: string;
  icon: LucideIcon;
  roles: UserRole[];
};

export type DashboardNavGroup = {
  id: string;
  title: string;
  items: DashboardNavItem[];
};

const All_ROLES: UserRole[] = ["customer", "support", "admin"];
const STAFF_ROLES: UserRole[] = ["support", "admin"];

export const dashboardNav: DashboardNavGroup[] = [
  {
    id: "store",
    title: "Tienda",
    items: [
      {
        id: "orders",
        title: "Pedidos",
        url: routes.orders,
        icon: PackageIcon,
        roles: STAFF_ROLES,
      },
      {
        id: "products",
        title: "Productos",
        url: routes.admin,
        icon: BoxesIcon,
        roles: ["admin"],
      },
      {
        id: "categories",
        title: "Categorías",
        url: routes.adminCategories,
        icon: TagsIcon,
        roles: ["admin"],
      },
      {
        id: "users",
        title: "Usuarios",
        url: routes.adminUsers,
        icon: UsersIcon,
        roles: ["admin"],
      },
      {
        id: "bus-destinations",
        title: "Destinos de flota",
        url: routes.adminBusDestinations,
        icon: BusIcon,
        roles: ["admin"],
      },
      {
        id: "hero-slides",
        title: "Anuncios",
        url: routes.heroSlides,
        icon: ImagesIcon,
        roles: STAFF_ROLES,
      },
    ],
  },
  {
    id: "account",
    title: "Cuenta",
    items: [
      {
        id: "overview",
        title: "Resumen",
        url: routes.dashboard,
        icon: Gauge,
        roles: All_ROLES,
      },
      {
        id: "my-orders",
        title: "Pedidos",
        url: routes.orders,
        icon: PackageIcon,
        roles: ["customer"],
      },
      {
        id: "profile",
        title: "Perfil",
        url: routes.profile,
        icon: UserIcon,
        roles: All_ROLES,
      },
      {
        id: "addresses",
        title: "Direcciones",
        url: routes.addresses,
        icon: MapPinIcon,
        roles: All_ROLES,
      },
      {
        id: "wishlist",
        title: "Favoritos",
        url: routes.wishlist,
        icon: HeartIcon,
        roles: All_ROLES,
      },
    ],
  },
];

export const getNavForRole = (role: UserRole) => {
  return dashboardNav
    .map((group) => {
      return {
        ...group,
        items: group.items.filter((item) => {
          return item.roles.includes(role);
        }),
      };
    })
    .filter((group) => {
      return group.items.length > 0;
    });
};

export const homeTrustStrip = [
  {
    icon: BadgePercentIcon,
    title: `${ONLINE_DISCOUNT_PERCENT}% de descuento en linea`,
    desc: "Pague en línea y el descuento se aplica automáticamente",
  },
  {
    icon: TruckIcon,
    title: "Entrega a domicilio",
    desc: 'Un "delivery" le lleva el pedido en La Paz y El Alto hasta la ubicación que marque. Otras ciudades: envío por flota.',
  },
  {
    icon: CreditCardIcon,
    title: "Pago en línea seguro",
    desc: "Confirmación de su pedido por correo electrónico",
  },
  {
    icon: HeadphonesIcon,
    title: "Atención de pedidos",
    desc: "Escríbanos desde la página de su pedido",
  },
];

export const HIGHLIGHTS = [
  "Pago seguro",
  "Soporte desde su pedido después del pago",
  "Entrega a domicilio en La Paz y El Alto",
];

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Cliente" },
  { value: "support", label: "Soporte" },
  { value: "admin", label: "Administrador" },
];

export const accountLinks = [
  { id: "dashboard", title: "Panel", url: routes.dashboard, icon: Gauge },
  { id: "orders", title: "Pedidos", url: routes.orders, icon: PackageIcon },
  { id: "profile", title: "Perfil", url: routes.profile, icon: UserIcon },
  {
    id: "addresses",
    title: "Direcciones",
    url: routes.addresses,
    icon: MapPinIcon,
  },
  {
    id: "wishlist",
    title: "Favoritos",
    url: routes.wishlist,
    icon: HeartIcon,
    roles: All_ROLES,
  },
];

export const roleLabel = (role: string) => {
  return (
    USER_ROLES.find((item) => {
      return item.value === role;
    })?.label ?? role
  );
};
