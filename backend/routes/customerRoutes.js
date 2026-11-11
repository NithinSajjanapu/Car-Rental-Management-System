const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const c = require("../controllers/customerController");
router.get("/", protect, c.listCustomers);
router.get("/history", protect, c.customerHistory);
router.get("/:id/profile", protect, c.customerProfile);
module.exports = router;
