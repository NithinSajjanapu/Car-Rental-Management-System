const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  registerBusiness,
  loginBusiness,
  getProfile,
} = require("../controllers/authController");

router.post("/register", registerBusiness);

router.post("/login", loginBusiness);

router.get("/profile", protect, getProfile);

module.exports = router;
