const mongoose = require("mongoose");

const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // Do not leave browser requests waiting for the driver's 30-second default
      // when Atlas is unavailable or has no reachable primary.
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });

    mongoose.connection.on("error", (error) => {
      console.error("MongoDB connection error:", error.message);
    });

    mongoose.connection.on("disconnected", () => {
      console.error(
        "MongoDB disconnected. Database requests will be unavailable until it reconnects.",
      );
    });

    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDatabase;
