const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  addVehicle,
  getVehicles,
  getVehicle,
  updateVehicle,
  deleteVehicle,
} = require("../controllers/vehicleController");

router.post("/", protect, upload.single("image"), addVehicle);

router.get("/", protect, getVehicles);

router.get("/:id", protect, getVehicle);

router.put("/:id", protect, upload.single("image"), updateVehicle);

router.delete("/:id", protect, deleteVehicle);

module.exports = router;
