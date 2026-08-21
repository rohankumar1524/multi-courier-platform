import { getSupportedCouriers } from "../couriers/courier.registry.js";
import OrderService from "../services/order.service.js";

class OrderController {

  async create(req, res, next) {
    try {
      const result =
        await OrderService.createOrder(
          req.validatedBody
        );

      res.status(
        result.existing ? 200 : 201
      ).json({
        success: true,

        data: result.order
      });

    } catch (error) {
      next(error);
    }
  }

  async track(req, res, next) {
    try {
      const result =
        await OrderService.trackOrder(
          req.params.orderId
        );

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      next(error);
    }
  }

  async cancel(req, res, next) {
    try {
      const result =
        await OrderService.cancelOrder(
          req.params.orderId
        );

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      next(error);
    }
  }

  async couriers(req, res) {
    res.json({
      success: true,

      data: {
        supportedCouriers: getSupportedCouriers()
      }
    });
  }
}

export default new OrderController();