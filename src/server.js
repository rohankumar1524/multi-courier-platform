
import config from "./config/index.js";

const PORT = config.port;


import express from "express";

import orderRoutes from "./routes/order.routes.js";

import requestId from "./middleware/request-id.middleware.js";

import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.use(requestId);


app.get('/', (req, res) => {
  res.json({ message: 'Multi-courier API is running' });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy"
  });
});

app.use(
  "/api/v1",
  orderRoutes
);

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(
    `Courier API running on port ${PORT}`
  );
});