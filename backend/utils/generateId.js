const Counter = require("../models/Counter");

const generateId = async (counterName, prefix) => {
  const counter = await Counter.findByIdAndUpdate(
    counterName,
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
    },
  );

  return prefix + String(counter.sequence).padStart(6, "0");
};

module.exports = generateId;
