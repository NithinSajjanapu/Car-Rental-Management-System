const router = require("express").Router();
const protect = require("../middleware/authMiddleware");
const { downloadInvoice } = require("../controllers/invoiceController");
router.get("/:id/download", protect, downloadInvoice);
module.exports = router;
