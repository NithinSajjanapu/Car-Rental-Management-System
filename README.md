# DriveAura Car Rental Management

A multi-business car rental operations web app built with Node.js, Express, MongoDB, and vanilla HTML/CSS/JavaScript.

## Run locally

1. Ensure MongoDB is running and configure `backend/.env` with `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and optionally `PORT`.
2. In `backend`, run `npm install` (only needed once) and then `npm start`.
3. Open [http://localhost:5000](http://localhost:5000), register a business, and add the first vehicle.

The site supports protected business workspaces, vehicle photo upload to MongoDB, fleet tracking, rentals, vehicle returns, billing, deposits, and history.
