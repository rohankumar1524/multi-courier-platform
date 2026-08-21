import express from "express";
import orderController from "../controllers/order.controller.js";

import { validateOrder } from "../middleware/validation.js";
const router = express.Router();

router.post(
  "/orders",
  validateOrder,
  orderController.create
);

router.get(
  "/orders/:orderId/track",
  orderController.track
);

router.post(
  "/orders/:orderId/cancel",
  orderController.cancel
);

router.get(
  "/couriers",
  orderController.couriers
);

export default router;