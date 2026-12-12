import { Router } from "express";
import { getDeliveryOptions } from "../controllers/delivery.controllers";

const router = Router();
router.get("/options", getDeliveryOptions);

export default router;
