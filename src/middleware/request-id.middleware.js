import { randomUUID } from "crypto";

export default function requestId(req, res, next) {
  req.requestId =
    req.headers["x-request-id"] ||
    randomUUID();

  res.setHeader(
    "x-request-id",
    req.requestId
  );

  next();
};