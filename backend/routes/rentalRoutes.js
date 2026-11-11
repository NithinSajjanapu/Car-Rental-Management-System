const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const c = require("../controllers/rentalController");
router.use(protect);
router.route("/").get(c.listRentals).post(c.createRental);
router.post("/:id/preview", c.previewRentalBill);
router.post("/:id/complete", c.completeRental);
router.post("/:id/cancel", c.cancelRental);
module.exports = router;
