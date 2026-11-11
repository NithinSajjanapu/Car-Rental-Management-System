const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },
    customerId: { type: String, required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    alternateMobile: { type: String, trim: true },
    aadhaarNumber: { type: String, required: true },
    drivingLicenseNumber: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    totalTimesRented: { type: Number, default: 0 },
  },
  { timestamps: true },
);

customerSchema.index({ businessId: 1, mobile: 1 }, { unique: true });
module.exports = mongoose.model("Customer", customerSchema);
