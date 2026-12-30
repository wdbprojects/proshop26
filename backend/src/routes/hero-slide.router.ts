import { Router } from "express";
import {
  createHeroSlide,
  deleteHeroSlide,
  listHeroSlides,
  listManagedHeroSlides,
  updateHeroSlide,
} from "../controllers/hero-slide-controllers";
import { getImageKitAuth } from "../controllers/admin.controllers";
import { requireAuth, requireStaff } from "../middlewares/authorization";

const router = Router();

router.get("/", listHeroSlides);

// everything under /manage is for admin and support
router.use("/manage", requireAuth, requireStaff);
router.get("/manage", listManagedHeroSlides);
router.get("/manage/imageKit/auth", getImageKitAuth);
router.post("/manage", createHeroSlide);
router.put("/manage/:id", updateHeroSlide);
router.delete("/manage/:id", deleteHeroSlide);

export default router;
