const mongoose = require("mongoose");

const rentalSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    rentalId: { type: String, required: true, unique: true },
    invoiceId: { type: String, default: null },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    // 6/12 are hourly plans; 24 and above represent daily plans in hours.
    plan: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "CANCELLED"],
      default: "ACTIVE",
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PENDING",
    },
    startDateTime: { type: Date, required: true },
    actualReturn: Date,
    startingOdometer: { type: Number, required: true },
    endingOdometer: Number,
    fuelRangeGiven: { type: Number, required: true },
    fuelRangeReturned: Number,
    depositVehicleName: { type: String, required: true },
    depositVehicleNumber: { type: String, required: true },
    depositVehicleReturned: { type: Boolean, default: false },
    baseRent: { type: Number, required: true },
    lateHourCharge: { type: Number, required: true },
    extraHourCharges: { type: Number, default: 0 },
    fuelCharges: { type: Number, default: 0 },
    damageCharges: { type: Number, default: 0 },
    challanCharges: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    distanceTravelled: { type: Number, default: 0 },
    fuelUsed: { type: Number, default: 0 },
    finalBill: { type: Number, default: 0 },
    paymentMethod: String,
    paymentDetails: String,
    receivedBy: String,
    remarks: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Rental", rentalSchema);
