function calculateBill(
  rental,
  returnedAt,
  endingOdometer,
  endingFuelRange,
  damageCost = 0,
  challanCost = 0,
  discount = 0,
) {
  const durationHours = Math.max(
    0,
    (new Date(returnedAt) - new Date(rental.startDateTime)) / 36e5,
  );
  const completeLateHours = Math.floor(
    Math.max(0, durationHours - rental.plan),
  );
  let baseRent = rental.baseRent;
  let extraHourCharges = 0;
  if (
    (rental.plan === 6 && completeLateHours > 3) ||
    (rental.plan === 12 && completeLateHours > 5)
  ) {
    baseRent =
      rental.plan === 6
        ? rental.baseRent * 0 + rental.vehicleId.pricing.twelveHours
        : rental.vehicleId.pricing.twentyFourHours;
    extraHourCharges = 0;
  } else if (rental.plan === 24 && completeLateHours > 7) {
    baseRent +=
      Math.ceil((durationHours - 24) / 12) *
      rental.vehicleId.pricing.twelveHours;
  } else extraHourCharges = completeLateHours * rental.lateHourCharge;
  const distanceTravelled = Math.max(
    0,
    Number(endingOdometer) - rental.startingOdometer,
  );
  const fuelUsed = Math.max(0, rental.fuelRangeGiven - Number(endingFuelRange));
  const fuelCharges = fuelUsed * 5;
  const challanCharges = Math.max(0, Number(challanCost));
  const finalBill = Math.max(
    0,
    Math.round(
      baseRent +
        extraHourCharges +
        fuelCharges +
        Number(damageCost) +
        challanCharges -
        Number(discount),
    ),
  );
  return {
    durationHours: Math.round(durationHours * 100) / 100,
    baseRent,
    extraHourCharges,
    distanceTravelled,
    fuelUsed,
    fuelCharges,
    challanCharges,
    finalBill,
  };
}
module.exports = { calculateBill };
