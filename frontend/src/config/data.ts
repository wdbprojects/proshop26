import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/config/type-schemas";

import { routes } from "@/config/routes";
import {
  CreditCardIcon,
  HeadphonesIcon,
  ShieldCheckIcon,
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

export const dashboardNav: DashboardNavGroup[] = [
  {
    id: "account",
    title: "Account",
    items: [
      {
        id: "overview",
        title: "Overview",
        url: routes.dashboard,
        icon: Gauge,
        roles: All_ROLES,
      },
      {
        id: "orders",
        title: "Orders",
        url: routes.orders,
        icon: PackageIcon,
        roles: All_ROLES,
      },
      {
        id: "profile",
        title: "Profile",
        url: routes.profile,
        icon: UserIcon,
        roles: All_ROLES,
      },
      {
        id: "addresses",
        title: "Addresses",
        url: routes.addresses,
        icon: MapPinIcon,
        roles: All_ROLES,
      },
      {
        id: "wishlist",
        title: "Wishlist",
        url: routes.wishlist,
        icon: HeartIcon,
        roles: All_ROLES,
      },
    ],
  },
  {
    id: "management",
    title: "Management",
    items: [
      {
        id: "products",
        title: "Products",
        url: routes.admin,
        icon: BoxesIcon,
        roles: ["admin"],
      },
      {
        id: "categories",
        title: "Categories",
        url: routes.adminCategories,
        icon: TagsIcon,
        roles: ["admin"],
      },
      {
        id: "users",
        title: "Users",
        url: routes.adminUsers,
        icon: UsersIcon,
        roles: ["admin"],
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
    title: `${ONLINE_DISCOUNT_PERCENT}% off line`,
    desc: "Pay by QR or card and the discount applies automatically",
  },
  {
    icon: TruckIcon,
    title: "Door-to-door delivery",
    desc: "Pin your location and a courier brings it to you",
  },
  {
    icon: CreditCardIcon,
    title: "Pay your way",
    desc: "Bank QR or card, with a confirmation by email",
  },
  {
    icon: HeadphonesIcon,
    title: "Order support",
    desc: "Chat with us from your order page",
  },
];

export const HIGHLIGHTS = [
  "Secure checkout",
  "Support from order after payment",
  "QR and credit/debit cards payment methods accepted",
];

export const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: "customer", label: "Customer" },
  { value: "support", label: "Support" },
  { value: "admin", label: "Admin" },
];

export const accountLinks = [
  { id: "dashboard", title: "Dashboard", url: routes.dashboard, icon: Gauge },
  { id: "orders", title: "Orders", url: routes.orders, icon: PackageIcon },
  { id: "profile", title: "Profile", url: routes.profile, icon: UserIcon },
  {
    id: "addresses",
    title: "Addresses",
    url: routes.addresses,
    icon: MapPinIcon,
  },
  {
    id: "wishlist",
    title: "Wishlist",
    url: routes.wishlist,
    icon: HeartIcon,
    roles: All_ROLES,
  },
];
