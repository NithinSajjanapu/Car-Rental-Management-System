# CAR RENTAL MANAGEMENT ADMIN WEBSITE – COMPLETE PROJECT SPECIFICATION (FINAL)

## PROJECT OVERVIEW

The Car Rental Management Admin Website manages the complete rental process for one or more vehicles through a simple, modern, admin interface. The system allows the administrator to manage vehicles, create rentals, return vehicles, calculate bills automatically, generate invoices, maintain customer records, and view rental history.

Only one administrator manages the system.

---

## LOGIN

Fields:
- Username
- Password

If credentials are correct: Redirect to Dashboard.
If incorrect: Display "Invalid Username or Password."

Security requirements:
- Passwords stored hashed (e.g. bcrypt), never plain text.
- Session expires after a period of inactivity.
- Basic brute-force protection (e.g. rate-limit login attempts).

---

## DASHBOARD

Header:
- Full-width gradient header
- Centered company logo/name (DriveAura)
- Logout icon (top-right)

Summary Cards:
1. Active
2. Completed
3. Earned

Quick Actions:
1. Give Vehicle
2. Take Vehicle
3. Customer History
4. Add Vehicle
5. Vehicle Status
6. Rental History

Each Quick Action Card contains: left icon, bold title, small subtitle, right arrow icon.

Clean UI: rounded corners, generous spacing, responsive layout, gradient colors.

---

## SUMMARY CARDS

**Active** – Total currently rented vehicles. Click opens Vehicle Status filtered by Rented.
**Completed** – Rentals completed in the current month (returned successfully only).
**Earned** – Total rental amount collected in the current month (completed + paid rentals only).

---

## QUICK ACTION 1 – ADD VEHICLE

### Vehicle Details
- Vehicle ID (Auto Generated)
- Vehicle Photo (By Upload)
- Vehicle Name
- Vehicle Number
- Brand
- Model
- Manufacturing Year
- Fuel Type
- Mileage
- Current Odometer
- Vehicle Type (Required — Select One): 5-Seater / 7-Seater
- Insurance Expiry Date
- Registration Expiry Date
- Service Due Date (Optional)

### Vehicle Pricing
Each vehicle has its own pricing, entered by the admin at the time of adding the vehicle:
- 6 Hrs Rate
- 12 Hrs Rate
- 24 Hrs Rate

*(Assumption: only these three base tiers are entered manually. Durations beyond 24 hours are NOT entered as separate multi-day rates — they are calculated automatically by the Plan Conversion Rules below, using 12-hr block additions. This avoids conflicting with the automatic rollover logic. Flag if manual multi-day rates were actually intended instead of automatic rollover.)*

### System Generated Fields
- Created At
- Updated At

### Vehicle Photo
- Upload image, store image, auto-generate thumbnail.
- Thumbnail displayed while selecting the vehicle in Give Vehicle.

### Edit / Deactivate Vehicle *(new — was missing)*
- Admin can edit all vehicle fields except Vehicle ID.
- Admin can mark a vehicle Inactive/Retired so it stops appearing in Give Vehicle, without deleting its history.

---

## QUICK ACTION 2 – GIVE VEHICLE

Create a new rental.

### Customer Details
- Customer Name (Required)
- Phone Number (Required)
- Alternate Phone Number (Optional)
- Aadhaar Number (Required)
- Driving Licence Number (Required)
- Address

### Customer Handling
- If the phone number already exists, reuse the existing customer record.
- Otherwise, create a new customer.

### Vehicle Selection
- Display only Available Vehicles.
- Show Vehicle Thumbnail, Vehicle Name, Vehicle Number.
- Only one vehicle can be selected.
- Duplicate active rentals for the same vehicle are not allowed.

### Plan Selection
Immediately after selecting a vehicle, admin selects a rental plan: 6 Hours / 12 Hours / 24 Hours.

Automatically display: Selected Plan, Plan Cost (as per the selected vehicle's own pricing, auto-shown).

### Rental Details
- Start Date & Time (Current Date/Time by default, editable)
- Starting Odometer Reading
- Fuel Range at Start (Remaining Kilometers)

### Deposit Vehicle (Two-Wheeler)
Customer must deposit a two-wheeler as collateral. Admin enters:
- Deposit Vehicle Name (Required)
- Deposit Vehicle Number (Required)

### On Save
- Rental Status = ACTIVE
- Vehicle Status = RENTED
- The applicable per-late-hour rate (based on Vehicle Type) is snapshotted onto the Rental record *(new — prevents recalculation errors if Vehicle Type/rate changes later)*
- Active count increases
- Vehicle appears in Take Vehicle

---

## QUICK ACTION 3 – TAKE VEHICLE

Display all ACTIVE rentals. Default sort: newest first.

Search: Customer Name, Vehicle Name.

### Return Details
- Return Date & Time
- Ending Odometer Reading
- Remaining Fuel Range
- Damage Cost (Defau-lt ₹0)
- Damaged Part Name (free text)
- Discount (Default ₹0)
- Payment Method (Required — Select One): Cash / UPI / Card / Bank Transfer / Other
- Payment Details
- Received By

### Deposit Vehicle Return *(new — was missing)*
- Confirm the deposited two-wheeler has been returned to the customer before marking rental COMPLETED.

### Validation
- Ending Odometer must be >= Starting Odometer. Placeholder: ">= Starting Reading".
- Return Date & Time must always be greater than Start Date & Time.

### Cancel Rental *(new — was missing)*
- Admin can cancel a rental created in error (before return) — Rental Status = CANCELLED, Vehicle Status reverts to AVAILABLE, does not count toward Completed/Earned.

---

## AUTOMATIC CALCULATIONS

System automatically calculates: Rental Duration, Distance Travelled, Fuel Used, Fuel Charges, Extra Hour Charges, Damage Charges, Discount, Final Bill.

Final Bill is rounded to the nearest whole ₹.

---

## PLAN CALCULATIONS

### Base Plans
Each vehicle has its own 6 Hrs / 12 Hrs / 24 Hrs pricing (from Add Vehicle). Example:

| Plan | Price |
|------|---|
| 6 Hours | ₹800 |
| 12 Hours | ₹1200 |
| 24 Hours | ₹2200 |

*(Sample values only — actual base prices vary per vehicle.)*

### Extra Hour Rule
Extra charges start only after one complete additional hour.

| Duration Used | Extra Charge |
|---|---|
| 6h 05m | No extra charge |
| 6h 15m | No extra charge |
| 6h 59m | No extra charge |
| 7h 00m | 1 Extra Hour |
| 7h 20m | 1 Extra Hour |
| 8h 00m | 2 Extra Hours |

### Late Hour Rate by Vehicle Type
Grace hours and conversion thresholds are identical for all vehicles. Only the per-hour late charge differs:

| Vehicle Type | Rate per Late Hour |
|---|---|
| 5-Seater | ₹100 |
| 7-Seater | ₹150 |

*(The rate applied to a rental is the one snapshotted at Give Vehicle time — see On Save above.)*

### Plan Conversion Rules

**6 Hour Plan**
- Late up to 3 complete hours: charged at the snapshotted per-late-hour rate.
- More than 3 hours late: auto-convert to 12 Hour Plan.

**12 Hour Plan**
- Late up to 5 complete hours: charged at the snapshotted per-late-hour rate.
- More than 5 hours late: auto-convert to 24 Hour Plan.

**24 Hour (1 Day) Plan**
- Late up to 7 complete hours: charged at the snapshotted per-late-hour rate.
- More than 7 hours late: auto-add another 12 Hour Plan.

**Example progression:**
```
24 Hours (1 Day) → 36 Hours → 48 Hours (2 Day) → 60 Hours →
72 Hours (3 Day) → 84 Hours → 96 Hours (4 Day) ...
```
Continue adding 12-Hour Plan charges (at the vehicle's base 12-hour rate) until the duration is covered.

---

## DISTANCE CALCULATION

Distance Travelled = Ending Odometer − Starting Odometer

---

## FUEL CALCULATION

Fuel Range = Remaining Kilometers.
Fuel Used = Start Fuel Range − End Fuel Range

- If End Fuel Range > Start Fuel Range: Fuel Used = 0, Fuel Charge = ₹0
- If Start Fuel Range > End Fuel Range: Fuel Charge = Fuel Used × ₹5

---

## DAMAGE

Damage Cost — entered manually. Default ₹0.

---

## DISCOUNT

Admin can enter a Discount Amount (cannot be negative).

**Final Bill = Base Rent + Extra Hour Charges + Fuel Charges + Damage Charges − Discount**

---

## RENTAL COMPLETION

After successful return:
- Rental Status = COMPLETED
- Vehicle Status = AVAILABLE
- Completed count increases
- Earned amount updates
- Invoice generated
- WhatsApp message prepared

---

## PDF INVOICE

Generated automatically. Simple, clean, non-messy layout.

Invoice includes:
Invoice Number, Invoice Date, Business Name, Company Address, Company Phone, Company Email, Customer Name, Customer Phone, Vehicle Name, Vehicle Number, Selected Plan, Plan Cost, Start Date & Time, Return Date & Time, Total Hours, Distance Travelled, Fuel Used, Fuel Cost, Extra Hour Charges, Damage Cost, Discount, Final Bill, Payment Method, Payment Details, Terms & Conditions, Signature, QR Code.

Invoice Number Format: `INV-YYYYMMDD-0001` (e.g. `INV-20260717-0001`)

*(To confirm: content of Terms & Conditions text, whose signature — admin or customer — and what the QR Code links to, e.g. invoice verification or payment link.)*

---

## WHATSAPP

After successful return + invoice generation, a small pop-up opens with 3 buttons:
1. Home
2. WhatsApp — opens WhatsApp, redirects to the customer's number, pre-filled message with Invoice PDF link.
3. Open Invoice — opens the generated invoice directly.

*(To confirm: destination of the "Home" button — Dashboard presumably.)*

Message template:
```
Hello [Customer Name],

Thank you for choosing DriveAura.

Your rental has been completed successfully.

Your invoice is ready.

Invoice Link:
[Invoice URL]

Thank you for choosing DriveAura.
Have a safe journey.
```

---

## QUICK ACTION 4 – VEHICLE STATUS

Filters: Available / Rented / All

Display: Vehicle Photo, Vehicle Name, Vehicle Number, Status, Current Odometer, Fuel Range, Last Rental Date.

Search: Vehicle Name, Vehicle Number.
Sort: Newest updated first.

---

## QUICK ACTION 5 – CUSTOMER HISTORY

Stores completed rentals permanently. Default sort: newest completed first.

Columns: Customer Name, Phone Number, Vehicle Name, Start Date & Time, Return Date & Time, Distance Travelled, Fuel Used, Damage Cost, Final Bill.

Actions: View Invoice, Download Invoice.
Search by Customer.

---

## QUICK ACTION 6 – RENTAL HISTORY

Displays every rental ever created. Newest first.

Columns: Rental ID, Invoice ID, Customer, Vehicle, Plan, Rental Status, Payment Status, Start Date, Return Date, Total Amount.

Actions: View, Print, Download Invoice, Search, Printable History.

---

## CUSTOMER DATABASE

- Customer ID
- Customer Name
- Phone Number
- Alternate Phone
- Address
- Aadhaar Number *(store encrypted at rest)*
- Driving Licence Number
- Created At
- Updated At
- Total Times Rented

---

## VEHICLE DATABASE

- Vehicle ID
- Vehicle Photo
- Vehicle Name
- Vehicle Number
- Brand
- Model
- Year
- Fuel Type
- Mileage
- Current Odometer
- Vehicle Type *(new — was missing)*
- 6 Hrs Rate, 12 Hrs Rate, 24 Hrs Rate *(new — was missing)*
- Insurance Expiry
- Registration Expiry
- Service Due
- Status (Available / Rented / Inactive)
- Created At
- Updated At

---

## RENTAL DATABASE

- Rental ID
- Invoice ID
- Vehicle ID
- Customer ID
- Plan
- Status (Active / Completed / Cancelled)
- Payment Status
- Start Date
- Return Date
- Starting Odometer
- Ending Odometer
- Starting Fuel Range
- Ending Fuel Range
- Distance Travelled
- Fuel Used
- Base Rent
- Applicable Late-Hour Rate (snapshotted at creation) *(new — was missing)*
- Extra Hour Charges
- Fuel Charges
- Damage Charges
- Discount
- Final Bill
- Deposit Vehicle Name *(new — was missing)*
- Deposit Vehicle Number *(new — was missing)*
- Deposit Vehicle Returned (Yes/No) *(new — was missing)*
- Created At
- Updated At
- Returned By

---

## VALIDATIONS

- Customer Name required.
- Phone Number: 10 digits, auto-displayed as `12345 67890`.
- Alternate Phone optional.
- Aadhaar: 12 digits, auto-displayed as `1234 5678 9012`.
- Driving Licence: formatted as `SS-RR-YYYY-NNNNNNN` *(confirm SS = state code, RR = RTO code — standard Indian DL format; relax validation if licences from non-standard formats are expected)*.
- Vehicle Type required.
- Vehicle selection required; only one vehicle per rental; no duplicate active rentals.
- Plan required.
- Start Date required; Return Date required; Return Date & Time > Start Date & Time.
- Ending Odometer >= Starting Odometer.
- Damage Cost cannot be negative.
- Fuel Range cannot be negative.
- Discount cannot be negative.
- No duplicate customer creation using the same phone number.
- Deposit Vehicle Name and Number required before Give Vehicle can be saved. *(new)*
- Payment Method required before Take Vehicle can be saved. *(new)*

---

## BUSINESS RULES

- Each vehicle has its own rental pricing (6/12/24 Hrs), set individually per vehicle. *(corrected — previously conflicted with per-vehicle pricing)*
- One rental contains only one vehicle.
- A vehicle cannot have more than one ACTIVE rental.
- Customer records are uniquely identified by phone number.
- Vehicle becomes RENTED immediately after rental creation.
- Vehicle becomes AVAILABLE immediately after successful return.
- Invoice is generated only after successful return.
- Earned amount updates only after successful return.
- Active rentals decrease immediately after return or cancellation.
- Extra-hour charges begin only after a complete additional hour.
- Late-hour charge rate is fixed per Vehicle Type (₹100 for 5-Seater, ₹150 for 7-Seater) and locked in at rental creation.
- Fuel charges apply only when the ending fuel range is less than the starting fuel range.
- Discounts are deducted from the final bill.
- Invoice numbers are always unique.
- Browser local timezone is used for all date and time calculations.
- Rental history and customer history are stored permanently unless deleted manually.
