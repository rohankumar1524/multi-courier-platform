import { getCourier, getSupportedCouriers  } from "../couriers/courier.registry.js";
  
export default function errorMiddleware(
  error,
  req,
  res,
  next
) {
  console.error({
    requestId: req.requestId,
    orderId: req.body?.order_id,
    courierPartner:
      req.body?.courier_partner,
    error: error.message,
    stack: error.stack
  });

  if (error.code === "UNKNOWN_COURIER") {
    return res.status(400).json({
      success: false,

      error: {
        code: "UNKNOWN_COURIER",

        message:
          "Unsupported courier partner",

        supportedCouriers:
          getSupportedCouriers()
      }
    });
  }

  if (error.message === "ORDER_NOT_FOUND") {
    return res.status(404).json({
      success: false,

      error: {
        code: "ORDER_NOT_FOUND",
        message: "Order not found"
      }
    });
  }

  return res.status(
    error.statusCode ||
    error.httpStatus ||
    500
  ).json({
    success: false,

    error: {
      code:
        error.code ||
        "INTERNAL_ERROR",

      message:
        error.statusCode < 500
          ? error.message
          : "Unable to process request"
    }
  });
};