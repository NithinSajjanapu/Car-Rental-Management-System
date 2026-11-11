const Vehicle = require("../models/Vehicle");
const generateId = require("../utils/generateId");

const normalizeVehicleNumber = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/\s/g, "");

const addVehicle = async (req, res, next) => {
  try {
    const {
      vehicleName,
      vehicleNumber,
      brand,
      model,
      manufacturingYear,
      color,
      fuelType,
      mileage,
      currentOdometer,
      fuelRange,
      vehicleType,
      sixHours,
      twelveHours,
      twentyFourHours,
      lateHourCharge,
      insuranceExpiry,
      registrationExpiry,
      serviceDue,
      chassisNumber,
      fastagAvailable,
      fastagBankName,
      ownerFullName,
      ownerMobileNumber,
      ownerAadhaarNumber,
      ownerAddress,
      ownerCity,
      fitiVillage,
      toolkitAvailable,
      jackAvailable,
      spareWheelAvailable,
      rcCardTaken,
      existingDamages,
    } = req.body;

    if (
      !vehicleName ||
      !vehicleNumber ||
      !brand ||
      !model ||
      !fuelType ||
      !vehicleType
    ) {
      return res
        .status(422)
        .json({
          success: false,
          message: "Complete all required vehicle details.",
        });
    }

    const vehicle = await Vehicle.create({
      businessId: req.business._id,
      vehicleId: await generateId("vehicle", "CAR"),
      vehicleName,
      vehicleNumber: normalizeVehicleNumber(vehicleNumber),
      brand,
      model,
      chassisNumber,
      manufacturingYear,
      color,
      fuelType,
      mileage,
      currentOdometer,
      fuelRange,
      vehicleType,
      pricing: {
        sixHours,
        twelveHours,
        twentyFourHours,
        lateHourCharge:
          lateHourCharge || (vehicleType === "7-Seater" ? 150 : 100),
      },
      owner: {
        fullName: ownerFullName,
        mobileNumber: ownerMobileNumber,
        aadhaarNumber: ownerAadhaarNumber,
        address: ownerAddress,
        city: ownerCity,
        fitiVillage,
      },
      fastagAvailable: fastagAvailable === "on" || fastagAvailable === "true",
      fastagBankName,
      equipment: {
        toolkitAvailable:
          toolkitAvailable === "on" || toolkitAvailable === "true",
        jackAvailable: jackAvailable === "on" || jackAvailable === "true",
        spareWheelAvailable:
          spareWheelAvailable === "on" || spareWheelAvailable === "true",
        rcCardTaken: rcCardTaken === "on" || rcCardTaken === "true",
      },
      existingDamages,
      insuranceExpiry,
      registrationExpiry,
      serviceDue,
      image: req.file
        ? { data: req.file.buffer, contentType: req.file.mimetype }
        : undefined,
    });

    res
      .status(201)
      .json({
        success: true,
        message: "Vehicle added successfully.",
        data: vehicle,
      });
  } catch (error) {
    next(error);
  }
};

const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({
      businessId: req.business._id,
      isActive: true,
    }).sort({ createdAt: -1 });
    res.json({ success: true, count: vehicles.length, data: vehicles });
  } catch (error) {
    next(error);
  }
};

const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({
      _id: req.params.id,
      businessId: req.business._id,
    });
    if (!vehicle)
      return res
        .status(404)
        .json({ success: false, message: "Vehicle not found." });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({
      _id: req.params.id,
      businessId: req.business._id,
    });
    if (!vehicle)
      return res
        .status(404)
        .json({ success: false, message: "Vehicle not found." });
    Object.assign(vehicle, req.body);
    if (req.body.vehicleNumber)
      vehicle.vehicleNumber = normalizeVehicleNumber(req.body.vehicleNumber);
    if (req.file)
      vehicle.image = { data: req.file.buffer, contentType: req.file.mimetype };
    await vehicle.save();
    res.json({
      success: true,
      message: "Vehicle updated successfully.",
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
};

const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({
      _id: req.params.id,
      businessId: req.business._id,
    });
    if (!vehicle)
      return res
        .status(404)
        .json({ success: false, message: "Vehicle not found." });
    vehicle.isActive = false;
    await vehicle.save();
    res.json({ success: true, message: "Vehicle deleted successfully." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addVehicle,
  getVehicles,
  getVehicle,
  updateVehicle,
  deleteVehicle,
};
