const Rental = require("../models/Rental");
const Vehicle = require("../models/Vehicle");
const Customer = require("../models/Customer");
const generateId = require("../utils/generateId");
const { calculateBill } = require("../services/rentalCalculationService");
const populate = [{ path: "vehicleId" }, { path: "customerId" }];

exports.createRental = async (req, res, next) => {
  try {
    const d = req.body;
    const phone = String(d.phone || "").replace(/\D/g, "");
    const aadhaarNumber = String(d.aadhaarNumber || "").replace(/\D/g, "");
    const drivingLicenseNumber = String(
      d.drivingLicenseNumber || "",
    ).toUpperCase();
    const depositVehicleNumber = String(d.depositVehicleNumber || "")
      .toUpperCase()
      .replace(/\s/g, "");
    const required = [
      "customerName",
      "phone",
      "aadhaarNumber",
      "drivingLicenseNumber",
      "vehicleId",
      "plan",
      "startDateTime",
      "startingOdometer",
      "fuelRangeGiven",
      "depositVehicleName",
      "depositVehicleNumber",
    ];
    if (required.some((k) => d[k] === undefined || d[k] === ""))
      return res
        .status(422)
        .json({
          success: false,
          message: "Please complete all required rental details.",
        });
    if (
      !/^\d{10}$/.test(phone) ||
      !/^\d{12}$/.test(aadhaarNumber) ||
      !/^[A-Z]{2}-\d{2}-\d{4}-\d{7}$/.test(drivingLicenseNumber)
    )
      return res
        .status(422)
        .json({
          success: false,
          message: "Enter a valid phone, Aadhaar, and driving licence number.",
        });
    const plan = Number(d.plan);
    if (
      !Number.isInteger(plan) ||
      (![6, 12].includes(plan) ? plan < 24 || plan % 24 !== 0 : false)
    )
      return res
        .status(422)
        .json({ success: false, message: "Choose a valid rental plan." });
    const vehicle = await Vehicle.findOne({
      _id: d.vehicleId,
      businessId: req.business._id,
      status: "AVAILABLE",
      isActive: true,
    });
    if (!vehicle)
      return res
        .status(409)
        .json({
          success: false,
          message: "That vehicle is no longer available.",
        });
    let customer = await Customer.findOne({
      businessId: req.business._id,
      mobile: phone,
    });
    if (!customer)
      customer = await Customer.create({
        businessId: req.business._id,
        customerId: await generateId("customer", "CUS"),
        fullName: d.customerName,
        mobile: phone,
        alternateMobile: String(d.alternatePhone || "").replace(/\D/g, ""),
        aadhaarNumber,
        drivingLicenseNumber,
        address: d.address,
      });
    const baseRent =
      plan === 6
        ? vehicle.pricing.sixHours
        : plan === 12
          ? vehicle.pricing.twelveHours
          : vehicle.pricing.twentyFourHours * (plan / 24);
    const rental = await Rental.create({
      businessId: req.business._id,
      rentalId: await generateId("rental", "REN"),
      vehicleId: vehicle._id,
      customerId: customer._id,
      plan,
      startDateTime: d.startDateTime,
      startingOdometer: d.startingOdometer,
      fuelRangeGiven: d.fuelRangeGiven,
      depositVehicleName: d.depositVehicleName,
      depositVehicleNumber,
      baseRent,
      lateHourCharge: vehicle.pricing.lateHourCharge,
    });
    vehicle.status = "RENTED";
    await vehicle.save();
    res
      .status(201)
      .json({
        success: true,
        message: "Vehicle handed over successfully.",
        data: await rental.populate(populate),
      });
  } catch (e) {
    next(e);
  }
};
exports.listRentals = async (req, res, next) => {
  try {
    const filter = { businessId: req.business._id };
    if (req.query.status) filter.status = req.query.status;
    const rows = await Rental.find(filter)
      .populate(populate)
      .sort({ createdAt: -1 });
    res.json({ success: true, data: rows });
  } catch (e) {
    next(e);
  }
};
exports.previewRentalBill = async (req, res, next) => {
  try {
    const rental = await Rental.findOne({
      _id: req.params.id,
      businessId: req.business._id,
      status: "ACTIVE",
    }).populate("vehicleId");
    if (!rental)
      return res
        .status(404)
        .json({ success: false, message: "Active rental not found." });
    const d = req.body;
    if (
      !d.actualReturn ||
      d.endingOdometer === "" ||
      d.fuelRangeReturned === "" ||
      Number(d.endingOdometer) <= rental.startingOdometer ||
      new Date(d.actualReturn) <= rental.startDateTime
    )
      return res
        .status(422)
        .json({
          success: false,
          message:
            "Enter a valid return time, ending odometer, and remaining fuel range to preview the bill.",
        });
    const bill = calculateBill(
      rental,
      d.actualReturn,
      d.endingOdometer,
      d.fuelRangeReturned,
      d.damageCharges || 0,
      d.challanCharges || 0,
      d.discount || 0,
    );
    res.json({
      success: true,
      data: {
        ...bill,
        damageCharges: Number(d.damageCharges || 0),
        discount: Number(d.discount || 0),
        taxAmount: 0,
      },
    });
  } catch (e) {
    next(e);
  }
};
exports.completeRental = async (req, res, next) => {
  try {
    const rental = await Rental.findOne({
      _id: req.params.id,
      businessId: req.business._id,
      status: "ACTIVE",
    }).populate("vehicleId");
    if (!rental)
      return res
        .status(404)
        .json({ success: false, message: "Active rental not found." });
    const d = req.body;
    if (
      !d.actualReturn ||
      Number(d.endingOdometer) <= rental.startingOdometer ||
      new Date(d.actualReturn) <= rental.startDateTime ||
      !d.paymentMethod ||
      !d.depositVehicleReturned
    )
      return res
        .status(422)
        .json({
          success: false,
          message:
            "Enter a return odometer value greater than the starting value, valid return data, payment method, and confirm the deposit vehicle was returned.",
        });
    if (d.paymentMethod === "UPI" && !String(d.paymentDetails || "").trim())
      return res
        .status(422)
        .json({
          success: false,
          message: "Enter the UTR number for a UPI payment.",
        });
    const bill = calculateBill(
      rental,
      d.actualReturn,
      d.endingOdometer,
      d.fuelRangeReturned,
      d.damageCharges || 0,
      d.challanCharges || 0,
      d.discount || 0,
    );
    Object.assign(rental, bill, {
      actualReturn: d.actualReturn,
      endingOdometer: d.endingOdometer,
      fuelRangeReturned: d.fuelRangeReturned,
      damageCharges: Number(d.damageCharges || 0),
      challanCharges: Number(d.challanCharges || 0),
      discount: Number(d.discount || 0),
      paymentMethod: d.paymentMethod,
      paymentDetails: d.paymentDetails,
      receivedBy: d.receivedBy,
      remarks: d.remarks,
      depositVehicleReturned: true,
      status: "COMPLETED",
      paymentStatus: "PAID",
      invoiceId: await generateId("invoice", "INV"),
    });
    rental.vehicleId.status = "AVAILABLE";
    rental.vehicleId.currentOdometer = d.endingOdometer;
    rental.vehicleId.fuelRange = d.fuelRangeReturned;
    await rental.vehicleId.save();
    await Customer.updateOne(
      { _id: rental.customerId },
      { $inc: { totalTimesRented: 1 } },
    );
    await rental.save();
    res.json({
      success: true,
      message: "Rental completed and invoice generated.",
      data: await Rental.findById(rental._id).populate(populate),
    });
  } catch (e) {
    next(e);
  }
};
exports.cancelRental = async (req, res, next) => {
  try {
    const r = await Rental.findOne({
      _id: req.params.id,
      businessId: req.business._id,
      status: "ACTIVE",
    });
    if (!r)
      return res
        .status(404)
        .json({ success: false, message: "Active rental not found." });
    await Vehicle.updateOne(
      { _id: r.vehicleId },
      { $set: { status: "AVAILABLE" } },
    );
    r.status = "CANCELLED";
    await r.save();
    res.json({ success: true, message: "Rental cancelled." });
  } catch (e) {
    next(e);
  }
};
