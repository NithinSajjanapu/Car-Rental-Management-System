// Imports
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const app = express();
const authRoutes = require("./routes/authRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const rentalRoutes = require("./routes/rentalRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const customerRoutes = require("./routes/customerRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

// Application middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(express.static(path.join(__dirname, "../frontend")));
// API routes
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/rentals", rentalRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/invoices", invoiceRoutes);

app.use("/api/auth", authRoutes);

// Frontend entry point and error handling
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "../frontend/login.html")),
);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
