import prisma from "../config/database.js";
import { getCourier } from "../couriers/courier.registry.js";

class OrderService {

  async createOrder(order) {

    const existing = await prisma.order.findUnique({
      where: {
        orderId: order.order_id
      }
    });

    /*
     * Idempotency:
     * same order_id must not create another shipment.
     */
    if (existing) {
      return {
        existing: true,
        order: existing
      };
    }

    const courier = getCourier(
      order.courier_partner
    );

    const result = await courier.createShipment(order);

    const savedOrder = await prisma.order.create({
      data: {
        orderId: order.order_id,

        courierPartner:
          order.courier_partner,

        courierOrderId:
          result.courierOrderId,

        awb:
          result.awb,

        status:
          result.status,

        requestPayload:
          result.rawRequest,

        responsePayload:
          result.rawResponse,

        trackingHistory: {
          create: {
            status: result.status,
            rawPayload: result.rawResponse
          }
        }
      }
    });

    return {
      existing: false,
      order: savedOrder
    };
  }

  async trackOrder(orderId) {
    const order = await prisma.order.findUnique({
      where: {
        orderId
      }
    });

    if (!order) {
      throw new Error("ORDER_NOT_FOUND");
    }

    const courier = getCourier(
      order.courierPartner
    );

    const reference =
      order.awb ||
      order.courierOrderId;

    const result =
      await courier.trackShipment(reference);

    await prisma.order.update({
      where: {
        id: order.id
      },

      data: {
        status: result.status,

        responsePayload:
          result.rawResponse
      }
    });

    await prisma.trackingHistory.create({
      data: {
        orderId: order.id,

        status: result.status,

        rawPayload:
          result.rawResponse
      }
    });

    return {
      orderId: order.orderId,

      courierPartner:
        order.courierPartner,

      awb: order.awb,

      status: result.status
    };
  }

  async cancelOrder(orderId) {
    const order = await prisma.order.findUnique({
      where: {
        orderId
      }
    });

    if (!order) {
      throw new Error("ORDER_NOT_FOUND");
    }

    const courier = getCourier(
      order.courierPartner
    );

    const reference =
      order.awb ||
      order.courierOrderId;

    const result =
      await courier.cancelShipment(reference);

    await prisma.order.update({
      where: {
        id: order.id
      },

      data: {
        status: "CANCELLED",

        responsePayload:
          result.rawResponse
      }
    });

    await prisma.trackingHistory.create({
      data: {
        orderId: order.id,

        status: "CANCELLED",

        rawPayload:
          result.rawResponse
      }
    });

    return {
      orderId: order.orderId,
      status: "CANCELLED"
    };
  }
}
export default new OrderService();