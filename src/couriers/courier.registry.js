import { UrbaneBoltAdapter } from "./urbanbolt.adapter.js";
import { MockCourierAdapter } from "./mockcourier.adapter.js";

import config from "../config/index.js";
const couriers = new Map();

couriers.set(
  "urbanebolt",
  new UrbaneBoltAdapter(config.urbanebolt)
);

couriers.set(
  "mock",
  new MockCourierAdapter()
);

export function getCourier(partner) {
  const courier = couriers.get(
    String(partner).toLowerCase()
  );

  if (!courier) {
    const error = new Error(
      `Unsupported courier: ${partner}`
    );

    error.code = "UNKNOWN_COURIER";
    error.supportedCouriers = [...couriers.keys()];

    throw error;
  }

  return courier;
}

export function getSupportedCouriers() {
  return [...couriers.keys()];
}