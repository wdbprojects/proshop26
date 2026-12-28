import express, { Router } from "express";
import {
  createVideoInvite,
  createStreamChannel,
  getAllOrders,
  getSingleOrder,
  updateFulfillmentHandler,
  manageSummaryHandler,
  listManagedOrdersHandler,
  updateDispatchHandler,
  uploadDocumentHandler,
  deleteDocumentHandler,
} from "../controllers/order.controllers";
import { requireAuth, requireStaff } from "../middlewares/authorization";

const router = Router();
router.use(requireAuth);

router.get("/manage", requireStaff, listManagedOrdersHandler);
router.get("/manage/summary", requireStaff, manageSummaryHandler);
router.get("/", getAllOrders);
router.get("/:id", getSingleOrder);
router.post("/:id/stream-channel", createStreamChannel);
router.post("/:id/video-invite", requireStaff, createVideoInvite);
router.patch("/:id/fulfillment", requireStaff, updateFulfillmentHandler);

router.patch("/:id/dispatch", requireStaff, updateDispatchHandler);
router.post(
  "/:id/documents",
  requireStaff,
  express.raw({
    type: ["image/jpeg", "image/png", "image/webp"],
    limit: "6mb",
  }),
  uploadDocumentHandler,
);
router.delete(
  "/:id/documents/:documentId",
  requireStaff,
  deleteDocumentHandler,
);

export default router;
