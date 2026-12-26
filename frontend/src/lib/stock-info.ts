export const LOW_STOCK = 5;

const AMBER =
  "border-amber-700/40 text-amber-700 dark:border-amber-300/40 dark:text-amber-300";
const GREEN =
  "border-green-700/40 text-green-700 dark:border-green-400/40 dark:text-green-400";
const RED = "border-destructive/40 text-destructive";

// exact numbers are only shown when it is running low: that is the useful momento for the customer
export const stockInfo = (stock: number, quantity = 1) => {
  if (stock <= 0) {
    return { text: "Agotado por el momento", className: RED };
  }
  if (quantity > stock) {
    return {
      text: `Solo quedan ${stock}: ajuste la cantidad`,
      className: AMBER,
    };
  }
  if (stock <= LOW_STOCK) {
    return { text: `Quedan solo ${stock}`, className: AMBER };
  }
  return { text: "Disponible", className: GREEN };
};
