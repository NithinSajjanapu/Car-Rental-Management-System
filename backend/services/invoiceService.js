const PDFDocument = require("pdfkit");

const addLine = (doc, label, value) => {
  doc
    .font("Helvetica")
    .fillColor("#4b5563")
    .text(label, 55, doc.y, { continued: true });
  doc.fillColor("#111827").text(`  ${value ?? "-"}`, { align: "right" });
};

const generateInvoiceBuffer = (rental, business) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 55, size: "A4" });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.rect(0, 0, 595, 110).fill("#171f38");
    doc
      .fillColor("white")
      .font("Helvetica-Bold")
      .fontSize(24)
      .text(business.businessName, 55, 38);
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(
        `${business.ownerName} | ${business.mobile} | ${business.email}`,
        55,
        72,
      );
    doc
      .fillColor("#2457e8")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("RENTAL INVOICE", 55, 140);
    doc.fillColor("#111827").fontSize(18).text(rental.invoiceId, 55, 158);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#4b5563")
      .text(
        `Invoice date: ${new Date(rental.actualReturn).toLocaleDateString("en-IN")}`,
        350,
        145,
        { align: "right" },
      );
    doc
      .moveDown(3)
      .fillColor("#111827")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("Customer details");
    doc.font("Helvetica").fontSize(10);
    addLine(doc, "Name", rental.customerId.fullName);
    addLine(doc, "Mobile", rental.customerId.mobile);
    addLine(doc, "Address", rental.customerId.address);
    doc
      .moveDown()
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("Vehicle and rental details");
    doc.font("Helvetica").fontSize(10);
    addLine(
      doc,
      "Vehicle",
      `${rental.vehicleId.vehicleName} (${rental.vehicleId.vehicleNumber})`,
    );
    addLine(
      doc,
      "Plan",
      rental.plan >= 24 ? `${rental.plan / 24} day(s)` : `${rental.plan} hours`,
    );
    addLine(
      doc,
      "Start / return",
      `${new Date(rental.startDateTime).toLocaleString("en-IN")} / ${new Date(rental.actualReturn).toLocaleString("en-IN")}`,
    );
    addLine(
      doc,
      "Odometer",
      `${rental.startingOdometer} km / ${rental.endingOdometer} km`,
    );
    addLine(doc, "Distance travelled", `${rental.distanceTravelled} km`);
    doc.moveDown().font("Helvetica-Bold").fontSize(12).text("Charges");
    doc.font("Helvetica").fontSize(10);
    addLine(doc, "Rental charges", `INR ${rental.baseRent}`);
    addLine(doc, "Extra / late charges", `INR ${rental.extraHourCharges}`);
    addLine(doc, "Fuel charges", `INR ${rental.fuelCharges}`);
    addLine(doc, "Damage charges", `INR ${rental.damageCharges}`);
    addLine(doc, "Discount", `INR ${rental.discount}`);
    doc.moveDown(0.5).rect(55, doc.y, 485, 38).fill("#eef2ff");
    doc
      .fillColor("#111827")
      .font("Helvetica-Bold")
      .fontSize(14)
      .text(`Total amount paid  INR ${rental.finalBill}`, 70, doc.y - 27, {
        align: "right",
      });
    doc
      .moveDown(3)
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#4b5563")
      .text(
        `Payment: ${rental.paymentMethod || "-"}     Received by: ${rental.receivedBy || business.ownerName}`,
      );
    doc.text(`Remarks: ${rental.remarks || "-"}`);
    doc
      .moveDown(4)
      .fillColor("#111827")
      .text("Authorized signature", 385, doc.y, { align: "center" });
    doc
      .moveTo(380, doc.y - 4)
      .lineTo(530, doc.y - 4)
      .stroke("#6b7280");
    doc.end();
  });

module.exports = { generateInvoiceBuffer };
