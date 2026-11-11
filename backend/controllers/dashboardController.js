const Vehicle = require("../models/Vehicle");
const Rental = require("../models/Rental");
exports.getDashboard = async (req, res, next) => {
  try {
    const businessId = req.business._id;
    const month = new Date();
    month.setDate(1);
    month.setHours(0, 0, 0, 0);
    const [vehicles, active, completed, revenue] = await Promise.all([
      Vehicle.countDocuments({ businessId, isActive: true }),
      Rental.countDocuments({ businessId, status: "ACTIVE" }),
      Rental.countDocuments({
        businessId,
        status: "COMPLETED",
        actualReturn: { $gte: month },
      }),
      Rental.aggregate([
        {
          $match: {
            businessId,
            status: "COMPLETED",
            actualReturn: { $gte: month },
          },
        },
        { $group: { _id: null, total: { $sum: "$finalBill" } } },
      ]),
    ]);
    res.json({
      success: true,
      data: { vehicles, active, completed, revenue: revenue[0]?.total || 0 },
    });
  } catch (e) {
    next(e);
  }
};
