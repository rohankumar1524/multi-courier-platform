# Multi Courier App

Multi Courier App is a Node.js-based platform for integrating and managing shipments across multiple courier partners. It provides APIs for creating, tracking, and managing orders with different courier services, streamlining logistics for businesses.

## Features

- Create shipment orders across multiple courier integrations.
- Track shipments and fetch status updates in real time.
- Cancel orders and log tracking history.
- Bulk order processing supported via worker.
- Extensible: Easily add new courier integrations.
- Uses PostgreSQL via Prisma ORM for data storage.

## Stack

- Node.js (Express)
- PostgreSQL
- Prisma ORM
- Redis (for caching or queuing, if applicable)
- Docker for containerization
- Jest for testing

## Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL database
- Docker (optional, recommended for local development)
- Redis server

### Clone the Repository

```bash
git clone <repository-url>
cd multi-courier-app
```

### Install Dependencies

```bash
npm install
```

### Environment Setup

1. Copy `.env` and fill in your secrets and database URLs as needed.
2. Example `.env` values:

```
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/multi_courier_platform"
REDIS_URL="redis://redis:6379"
```

### Database Migration & Prisma Client Generation

```bash
npm run prisma:migrate
npm run prisma:generate
```

### Running the Application

- In development:

  ```bash
  npm run dev
  ```

- To start in production:

  ```bash
  npm start
  ```

- To run the bulk order worker:

  ```bash
  npm run worker
  ```

### Docker Usage

Build and run the application using Docker.

```bash
docker compose up --build
```

## Project Structure

```
src/
  config/          # Configuration files (e.g., database)
  controllers/     # Express route handlers
  services/        # Business logic (e.g., order.service.js)
  prisma/          # Prisma schema and migrations
  server.js         # App entrypoint
```

## Scripts

- `npm run dev` — Start server with hot reloading
- `npm start` — Start server (prod)
- `npm run prisma:generate` — Generate Prisma client
- `npm run prisma:migrate` — Run DB migrations
- `npm test` — Run tests

## Docker

Run Docker command in terminal:

```bash
- `docker compose up --build`
```

## Environment Variables

Some required `.env` settings:

- `PORT`: Server port
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis server URL
- Courier-specific credentials (see `.env` for required keys)

## Adding New Couriers

1. Implement a courier integration in `/src/services/couriers/`.
2. Register and expose new courier services as needed.
3. Update the order service and routes if necessary.

## License

MIT

## Author

[Rohan Verma]