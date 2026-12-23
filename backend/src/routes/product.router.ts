import { Router } from "express";
import {
  getAllProducts,
  getCategories,
  getProductBySlug,
  listSitemapProducts,
  suggestProducts,
} from "../controllers/product.controllers";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-cache");
  next();
});

router.get("/", getAllProducts);
router.get("/categories", getCategories);
/* Must come before /:slug - otherwise Express matches "suggest" as a slang value and this route is never reached */
router.get("/suggest", suggestProducts);
router.get("/sitemap", listSitemapProducts);
router.get("/:slug", getProductBySlug);

export default router;
