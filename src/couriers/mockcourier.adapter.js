import { randomUUID } from 'node:crypto';

import {CourierInterface} from "./courier.interface.js";

export class MockCourierAdapter extends CourierInterface {

  async authenticate() {
    return "mock-token";
  }

  async createShipment(order) {
    return {
      courierOrderId: `MOCK-${randomUUID()}`,
      awb: `MOCK-AWB-${Date.now()}`,
      status: "CREATED",

      rawRequest: order,

      rawResponse: {
        success: true,
        courier: "mock"
      }
    };
  }

  async trackShipment(reference) {
    return {
      status: "IN_TRANSIT",

      rawResponse: {
        reference,
        status: "IN_TRANSIT"
      }
    };
  }

  async cancelShipment(reference) {
    return {
      status: "CANCELLED",

      rawResponse: {
        reference,
        status: "CANCELLED"
      }
    };
  }
}

