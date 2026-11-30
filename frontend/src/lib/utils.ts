import { STORE_CURRENCY } from "@/config/store";

export { cn } from "cn";

export const formatOrderWhen = (
  iso: string,
  opts: Intl.DateTimeFormatOptions = {},
) => {
  const { dateStyle = "medium" } = opts;
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-BO", {
    dateStyle: dateStyle,
    timeStyle: "short",
    timeZone: "America/La_Paz",
  }).format(date);
};

// format price
export const formatPrice = (
  cents: number,
  currency: string = STORE_CURRENCY,
) => {
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency: (currency || STORE_CURRENCY).toUpperCase(),
  }).format(cents / 100);
};

// format number with decimal places
export const formatNumberWithDecimal = (num: number): string => {
  const [int, decimal] = num.toString().split(".");
  return decimal ? `${int}.${decimal.padEnd(2, "0")}` : `${int}.00`;
};

// helper that handles accents
export const slugify = (value: string) => {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "")
    .replace(/^-+|-+$/g, "");
};

export const initials = (name?: string | null) => {
  const letters = (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => {
      return part[0]?.toUpperCase();
    })
    .join("");
  return letters || "?";
};

export const plural = (count: number, one: string, many: string) => {
  return `${count} ${count === 1 ? one : many}`;
};

export const shorten = (text: string, max: number) => {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}...` : text;
};
