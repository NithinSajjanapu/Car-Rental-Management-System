const Customer = require("../models/Customer");
const Rental = require("../models/Rental");
exports.listCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find({
      businessId: req.business._id,
    }).sort({ updatedAt: -1 });
    res.json({ success: true, data: customers });
  } catch (e) {
    next(e);
  }
};
exports.customerHistory = async (req, res, next) => {
  try {
    const rows = await Rental.find({
      businessId: req.business._id,
      status: "COMPLETED",
    })
      .populate("customerId vehicleId")
      .sort({ actualReturn: -1 });
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
};
exports.customerProfile = async (req, res, next) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      businessId: req.business._id,
    });
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Customer not found." });
    const rentals = await Rental.find({
      businessId: req.business._id,
      customerId: customer._id,
    })
      .populate("vehicleId")
      .sort({ startDateTime: -1 });
    res.json({
      success: true,
      data: {
        customer,
        rentals,
        firstRentalDate: rentals.length
          ? rentals[rentals.length - 1].startDateTime
          : null,
        latestRentalDate: rentals[0]?.startDateTime || null,
      },
    });
  } catch (e) {
    next(e);
  }
};
