# Cinema API

A NestJS REST API for films, halls, showings, and seat bookings. PostgreSQL stores the data, and TypeORM migrations manage the schema.

## Setup

    npm ci
    cp .env.example .env
    docker compose up -d --wait
    npm run migration:run
    npm run seed
    npm run start:dev

The seed creates two films, two halls, four showings on different dates, and one booking. It can be run again without creating duplicates.

## Environment variables

    PORT=3102
    DB_HOST=127.0.0.1
    DB_PORT=5433
    DB_NAME=cinema
    DB_USER=cinema
    DB_PASSWORD=cinema_dev_password

`PORT` sets the HTTP server port. `DB_HOST` and `DB_PORT` address PostgreSQL from the host machine. `DB_NAME`, `DB_USER`, and `DB_PASSWORD` configure the database and its credentials. The example password is for local development.

## API and verification

Open [Swagger UI](http://localhost:3102/docs). The `date` filter uses UTC calendar days. Showings are sorted by start time, with ascending IDs breaking ties. Prices and totals are in kopecks.

Open `requests.http` in VS Code with the REST Client extension and run the requests from top to bottom. Named requests supply IDs to later requests. If you change `PORT`, update `baseUrl` in the request file.

## Migrations

    npm run migration:show
    npm run migration:revert

Reverting the initial migration removes the cinema tables and their data. Apply it again with `npm run migration:run`.
