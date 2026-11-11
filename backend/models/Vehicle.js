const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    vehicleId: {
      type: String,
      unique: true,
    },

    vehicleName: {
      type: String,
      required: true,
      trim: true,
    },

    vehicleNumber: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    brand: {
      type: String,
      required: true,
      trim: true,
    },

    model: {
      type: String,
      required: true,
      trim: true,
    },

    chassisNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },

    manufacturingYear: {
      type: Number,
      required: true,
    },

    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "CNG", "Electric"],
      required: true,
    },

    mileage: {
      type: Number,
      required: true,
    },

    currentOdometer: {
      type: Number,
      required: true,
    },

    fuelRange: {
      type: Number,
      default: 0,
    },

    vehicleType: {
      type: String,
      enum: ["5-Seater", "7-Seater"],
      required: true,
    },

    pricing: {
      sixHours: {
        type: Number,
        required: true,
      },
      twelveHours: {
        type: Number,
        required: true,
      },
      twentyFourHours: {
        type: Number,
        required: true,
      },
      lateHourCharge: {
        type: Number,
        required: true,
      },
    },

    owner: {
      fullName: { type: String, trim: true },
      mobileNumber: { type: String, trim: true },
      aadhaarNumber: { type: String, trim: true },
      address: { type: String, trim: true },
      city: { type: String, trim: true },
      fitiVillage: { type: String, trim: true },
    },

    fastagAvailable: {
      type: Boolean,
      default: false,
    },

    fastagBankName: {
      type: String,
      trim: true,
    },

    equipment: {
      toolkitAvailable: { type: Boolean, default: false },
      jackAvailable: { type: Boolean, default: false },
      spareWheelAvailable: { type: Boolean, default: false },
      rcCardTaken: { type: Boolean, default: false },
    },

    existingDamages: {
      type: String,
      trim: true,
    },

    insuranceExpiry: {
      type: Date,
    },

    registrationExpiry: {
      type: Date,
    },

    serviceDue: {
      type: Date,
    },

    image: {
      data: Buffer,
      contentType: String,
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "RENTED", "INACTIVE"],
      default: "AVAILABLE",
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

vehicleSchema.set("toJSON", {
  transform: (_, ret) => {
    if (ret.image?.data)
      ret.thumbnail = `data:${ret.image.contentType || "image/jpeg"};base64,${Buffer.from(ret.image.data).toString("base64")}`;
    delete ret.image;
    return ret;
  },
});

module.exports = mongoose.model("Vehicle", vehicleSchema);
