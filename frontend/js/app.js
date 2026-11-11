// Shared frontend helpers
const API = "http://localhost:5000/api",
  token = () => localStorage.getItem("driveaura_token"),
  money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN"),
  date = (d) => (d ? new Date(d).toLocaleString("en-IN") : "—"),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>'"]/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[c],
    );
const request = async (p, o = {}) => {
  let r = await fetch(API + p, {
      ...o,
      headers: {
        ...(o.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        Authorization: "Bearer " + token(),
      },
    }),
    d = await r.json().catch(() => ({ message: "Request failed" }));
  if (!r.ok) throw Error(d.message);
  return d;
};
const localDateTimeValue = (value = new Date()) => {
    const offset = value.getTimezoneOffset() * 60000;
    return new Date(value.getTime() - offset).toISOString().slice(0, 16);
  },
  thumb = (v) =>
    v.thumbnail
      ? `<img class="thumb" style="width:40px;height:30px;object-fit:cover;border-radius:5px;vertical-align:middle" src="${v.thumbnail}">`
      : "🚗",
  plan = (p) => (p >= 24 ? `${p / 24} day(s)` : p + " hours"),
  formatMobile = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 10
      ? `${digits.slice(0, 5)} ${digits.slice(5)}`
      : String(value || "");
  },
  formatAadhaar = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    return digits.length === 12
      ? `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`
      : String(value || "");
  };
const shell = (t, b) =>
  `<aside><a class=brand href=dashboard.html>✦ <span>DriveAura</span></a><nav><a href=dashboard.html>Overview</a><a href=give-vehicle.html>New rental</a><a href=take-vehicle.html>Returns</a><a href=add-vehicle.html>Fleet</a><a href=vehicle-status.html>Vehicle status</a><a href=rental-history.html>Rental history</a><a href=customer-history.html>Customers</a></nav><button class=ghost id=logout>Sign out</button></aside><main><header><div><p class=eyebrow>DRIVE SMARTER</p><h1>${t}</h1></div><div class=profile>${esc(JSON.parse(localStorage.getItem("driveaura_user") || "{}").businessName || "Your workspace")}</div></header>${b}</main>`;
const input = (n, l, t = "text", x = "") =>
    `<label>${l}<input name=${n} type=${t} ${x} required></label>`,
  form = (t, f, s) =>
    `<section class=panel><h2>${t}</h2><form id=main-form class=form-grid>${f}<div class=form-actions><button class=primary>${s}</button></div></form></section>`;
function attach() {
  logout.onclick = () => {
    localStorage.clear();
    location.href = "login.html";
  };
}
// Dashboard page
async function dashboard() {
  let d = (await request("/dashboard")).data;
  document.body.innerHTML = shell(
    "Good morning",
    `<section class=hero><div><p>Keep your fleet moving smoothly.</p><a class="primary button" href=give-vehicle.html>Create a rental &rarr;</a></div><div class=hero-orb>${d.active}<small>active rentals</small></div></section><section class=stats><article><small>Fleet vehicles</small><strong>${d.vehicles}</strong></article><article><small>Active rentals</small><strong>${d.active}</strong></article><article><small>Completed this month</small><strong>${d.completed}</strong></article><article><small>Collected this month</small><strong>${money(d.revenue)}</strong></article></section><section class=panel><h2>Quick actions</h2><div class=action-grid><a href=add-vehicle.html>🚗 <b>Add a vehicle</b><span>Grow your available fleet</span></a><a href=take-vehicle.html>↩ <b>Take a vehicle</b><span>Complete a return and bill</span></a><a href=vehicle-status.html>◉ <b>Vehicle status</b><span>Review availability</span></a></div></section>`,
  );
  attach();
}
function formats() {
  let fmt = (n, max, g) => {
    let e = document.querySelector(`[name=${n}]`);
    e?.addEventListener("input", () => {
      let x = e.value.replace(/\D/g, "").slice(0, max),
        i = 0;
      e.value = g
        .map((z) => x.slice(i, (i += z)))
        .filter(Boolean)
        .join(" ");
    });
  };
  fmt("phone", 10, [5, 5]);
  fmt("alternatePhone", 10, [5, 5]);
  fmt("ownerMobileNumber", 10, [5, 5]);
  fmt("aadhaarNumber", 12, [4, 4, 4]);
  fmt("ownerAadhaarNumber", 12, [4, 4, 4]);
  ["vehicleNumber", "depositVehicleNumber"].forEach((n) =>
    document
      .querySelector(`[name=${n}]`)
      ?.addEventListener(
        "input",
        (e) =>
          (e.target.value = e.target.value.toUpperCase().replace(/\s/g, "")),
      ),
  );
  let d = document.querySelector("[name=drivingLicenseNumber]");
  d?.addEventListener("input", () => {
    let x = d.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 15);
    d.value = [x.slice(0, 2), x.slice(2, 4), x.slice(4, 8), x.slice(8)]
      .filter(Boolean)
      .join("-");
  });
}
async function fleet() {
  let vs = (await request("/vehicles")).data,
    add = location.search;
  document.body.innerHTML = shell(
    "Your fleet",
    add
      ? form(
          "Add a vehicle",
          `<section class="form-section"><h3>1. Vehicle details</h3><div class="form-grid section-grid">${input("vehicleName", "Vehicle name")}${input("vehicleNumber", "Registration number")}${input("brand", "Brand")}${input("model", "Model")}${input("manufacturingYear", "Manufacturing year", "number", "min=1900 max=2100")}${input("color", "Colour")}${input("chassisNumber", "Chassis number")}<label>Fuel type<select name=fuelType required><option value="">Select fuel type</option><option>Petrol</option><option>Diesel</option><option>CNG</option><option>Electric</option></select></label><label>Vehicle type<select name=vehicleType required><option value="">Select vehicle type</option><option>5-Seater</option><option>7-Seater</option></select></label>${input("mileage", "Mileage", "number", "min=0")}${input("currentOdometer", "Current odometer", "number", "min=0")}${input("fuelRange", "Fuel range", "number", "min=0")}<label class="check compact-check"><input name=fastagAvailable type=checkbox> FASTag available</label><label id="fastag-bank-field" hidden>FASTag bank name<input name=fastagBankName disabled></label></div></section><section class="form-section"><h3>2. Owner details</h3><div class="form-grid section-grid">${input("ownerFullName", "Owner full name")}${input("ownerMobileNumber", "Mobile number", "tel", "placeholder='Enter 10-digit mobile number'")}${input("ownerAadhaarNumber", "Aadhaar number", "text", "placeholder='Enter 12-digit Aadhaar number'")}<label>Full address<textarea name=ownerAddress required></textarea></label>${input("ownerCity", "City")}${input("fitiVillage", "Village")}</div></section><section class="form-section"><h3>3. Plan details</h3><div class="form-grid section-grid">${input("sixHours", "Six hours charge (6hrs)", "number", "min=0")}${input("twelveHours", "Twelve hours charge (12hrs)", "number", "min=0")}${input("twentyFourHours", "One day charge (1day)", "number", "min=0")}${input("lateHourCharge", "Extra hour charge", "number", "min=0")}</div></section><section class="form-section"><h3>4. Upload car photo</h3><div class="form-grid section-grid"><label class="full-width">Car photo<input name=image type=file accept=image/*></label></div></section><section class="form-section"><h3>5. Vehicle checklist</h3><div class="checklist"><label class="check compact-check"><input name=toolkitAvailable type=checkbox> Toolkit available</label><label class="check compact-check"><input name=jackAvailable type=checkbox> Jack available</label><label class="check compact-check"><input name=spareWheelAvailable type=checkbox> Spare wheel available</label><label class="check compact-check"><input name=rcCardTaken type=checkbox> RC card taken</label></div></section><section class="form-section"><h3>6. Existing scratches and damages</h3><label class="damage-note">Notes<textarea name=existingDamages placeholder="Describe existing scratches, dents, or other damage."></textarea></label></section>`,
          "Add vehicle",
        )
      : `<a class="primary button" href="add-vehicle.html?new=1">+ Add vehicle</a><section class="panel table-wrap"><table><thead><tr><th>Thumbnail</th><th>Vehicle</th><th>Registration</th><th>Status</th></tr></thead><tbody>${vs.map((v) => `<tr><td>${thumb(v)}</td><td>${esc(v.vehicleName)}</td><td>${esc(v.vehicleNumber)}</td><td>${v.status}</td></tr>`).join("")}</tbody></table></section>`,
  );
  attach();
  if (add) {
    formats();
    const fastag = document.querySelector("[name=fastagAvailable]");
    const fastagBank = document.querySelector("[name=fastagBankName]");
    const fastagBankField = document.getElementById("fastag-bank-field");
    fastag.onchange = () => {
      fastagBankField.hidden = !fastag.checked;
      fastagBank.disabled = !fastag.checked;
      fastagBank.required = fastag.checked;
      if (!fastag.checked) fastagBank.value = "";
    };
    document.getElementById("main-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await request("/vehicles", {
          method: "POST",
          body: new FormData(e.target),
        });
        location.href = "add-vehicle.html";
      } catch (x) {
        alert(x.message);
      }
    };
  }
}
async function newRental() {
  let vs = (await request("/vehicles")).data.filter(
      (v) => v.status === "AVAILABLE",
    ),
    opts = vs
      .map(
        (v) =>
          `<option value=${v._id}>${v.vehicleName} — ${v.vehicleNumber}</option>`,
      )
      .join("");
  document.body.innerHTML = shell(
    "Create a rental",
    form(
      "Customer, vehicle & handover",
      `${input("customerName", "Customer name")}${input("phone", "Phone number", "tel", "placeholder='12345 67890'")}${input("alternatePhone", "Alternate phone", "tel")}${input("aadhaarNumber", "Aadhaar number", "text", "placeholder='1234 1234 1234'")}${input("drivingLicenseNumber", "Driving licence", "text", "placeholder='TS-09-2023-1234567'")}<label>Address<textarea name=address></textarea></label><label>Available vehicle<select name=vehicleId>${opts}</select></label><label>Plan<select name=plan><option value=6>6 Hours</option><option value=12>12 Hours</option><option value=24>1 Day</option><option value=48>2 Days</option><option value=custom>Custom Days</option></select></label><label id=custom hidden>Custom days<input name=customDays type=number min=1></label>${input("startDateTime", "Start date & time", "datetime-local")}${input("startingOdometer", "Starting odometer", "number")}${input("fuelRangeGiven", "Fuel range at start", "number")}${input("depositVehicleName", "Deposit two-wheeler name")}${input("depositVehicleNumber", "Deposit two-wheeler number")}`,
      "Hand over vehicle",
    ),
  );
  attach();
  formats();
  let f = document.getElementById("main-form");
  f.plan.onchange = () =>
    (document.getElementById("custom").hidden = f.plan.value !== "custom");
  f.onsubmit = async (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(f));
    d.phone = d.phone.replace(/\D/g, "");
    d.aadhaarNumber = d.aadhaarNumber.replace(/\D/g, "");
    d.plan = d.plan === "custom" ? d.customDays * 24 : d.plan;
    try {
      await request("/rentals", { method: "POST", body: JSON.stringify(d) });
      location.href = "take-vehicle.html";
    } catch (x) {
      alert(x.message);
    }
  };
}
async function status() {
  let vs = (await request("/vehicles")).data;
  document.body.innerHTML = shell(
    "Vehicle status",
    `<div class=toolbar><p>Review fleet availability.</p><label>Filter <select id=f><option>All</option><option>Available</option><option>Not Available</option></select></label></div><section class=vehicle-grid id=list></section>`,
  );
  attach();
  let render = () => {
    let items = vs.filter(
      (v) =>
        f.value === "All" ||
        (f.value === "Available" && v.status === "AVAILABLE") ||
        (f.value === "Not Available" && v.status !== "AVAILABLE"),
    );
    list.innerHTML =
      items
        .map(
          (v) =>
            `<article class=vehicle-card>${thumb(v)}<span class="badge ${v.status.toLowerCase()}">${v.status}</span><h2>${v.vehicleName}</h2><p>${v.vehicleNumber} · ${v.vehicleType}</p></article>`,
        )
        .join("") || "<p class=empty>No matching vehicles.</p>";
  };
  f.onchange = render;
  render();
}
async function history(customers = false) {
  let rs = (await request(customers ? "/customers/history" : "/rentals")).data;
  let headings = customers
    ? "<th>Customer</th><th>Vehicle</th><th>Plan</th><th>Status</th><th>Total</th>"
    : "<th>Rental ID</th><th>Vehicle</th><th>Plan</th><th>Status</th><th>Total</th>";
  document.body.innerHTML = shell(
    customers ? "Customer history" : "Rental history",
    `<section class="panel table-wrap"><table><thead><tr>${headings}</tr></thead><tbody>${rs.map((r) => `<tr onclick="location.href='${customers ? "customer-profile" : "rental-details"}.html?id=${customers ? r.customerId._id : r._id}'"><td>${customers ? r.customerId.fullName : r.rentalId}</td><td>${r.vehicleId.vehicleName}</td><td>${plan(r.plan)}</td><td>${r.status}</td><td>${money(r.finalBill)}</td></tr>`).join("")}</tbody></table></section>`,
  );
  attach();
}
async function details(customer = false) {
  let id = new URLSearchParams(location.search).get("id"),
    d = customer
      ? (await request(`/customers/${id}/profile`)).data
      : (await request("/rentals")).data.find((x) => x._id === id),
    c = customer ? d.customer : d.customerId,
    rs = customer ? d.rentals : [d];
  c.mobile = formatMobile(c.mobile);
  c.aadhaarNumber = formatAadhaar(c.aadhaarNumber);
  document.body.innerHTML = shell(
    customer ? "Customer profile" : "Rental details",
    `<section class=panel><h2>${c.fullName}</h2><p>${c.mobile} · ${c.aadhaarNumber} · ${c.drivingLicenseNumber}</p><p>${c.address || ""}</p></section><section class=panel><h2>Rental timeline</h2>${rs.map((r) => `<p>${r.vehicleId.vehicleName} — ${date(r.startDateTime)} — ${money(r.finalBill)} — ${r.status}</p>`).join("")}</section>`,
  );
  attach();
}
async function returns() {
  let rs = (await request("/rentals?status=ACTIVE")).data;
  document.body.innerHTML = shell(
    "Vehicle returns",
    `<section class=panel><h2>Active rentals</h2>${rs.map((r) => `<article class=rental-list><b>${r.customerId.fullName} — ${r.vehicleId.vehicleName}</b><button class="primary finish" data-id="${r._id}" data-odo="${r.startingOdometer}">Finish</button></article>`).join("") || "<p class=empty>No active rentals.</p>"}</section>`,
  );
  attach();
  document
    .querySelectorAll(".finish")
    .forEach((b) => (b.onclick = () => finish(b.dataset.id, b.dataset.odo)));
}
function finish(id, odo) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class=modal><section class=panel><form id=return-form class=form-grid>${input("actualReturn", "Return time", "datetime-local")}${input("endingOdometer", "Ending odometer", "number", `min=${odo}`)}${input("fuelRangeReturned", "Fuel range", "number", "min=0")}<label>Payment method<select name=paymentMethod><option>Cash</option><option>UPI</option><option>Card</option></select></label><label class=check><input name=depositVehicleReturned type=checkbox required> Deposit vehicle returned</label><div class=form-actions><button class=primary>Finish</button></div></form></section></div>`,
  );
  document.getElementById("return-form").onsubmit = async (e) => {
    e.preventDefault();
    let d = Object.fromEntries(new FormData(e.target));
    d.depositVehicleReturned = true;
    let r = await request(`/rentals/${id}/complete`, {
      method: "POST",
      body: JSON.stringify(d),
    });
    let m = `Hello ${r.data.customerId.fullName}, Thank you for choosing DriveAura. Your vehicle rental has been successfully completed. Please find your invoice attached.`;
    document.body.innerHTML = shell(
      "Rental completed",
      `<section class=panel><h2>Rental completed successfully</h2><a class="primary button" href=dashboard.html>Home</a> <a class="primary button" target=_blank href="https://wa.me/91${r.data.customerId.mobile}?text=${encodeURIComponent(m)}">WhatsApp</a> <a class="primary button" href="${API}/invoices/${r.data._id}/download">Download Invoice</a></section>`,
    );
    attach();
  };
}
// Rental-flow enhancements preserve the existing page shell and API contract.
newRental = async function () {
  const vs = (await request("/vehicles")).data.filter(
    (v) => v.status === "AVAILABLE",
  );
  const vehicleChoices = vs.length
    ? `<div class="vehicle-picker" role="radiogroup" aria-label="Available vehicle">${vs.map((v) => `<button type="button" class="vehicle-choice" role="radio" aria-checked="false" data-id="${v._id}">${v.thumbnail ? `<img src="${esc(v.thumbnail)}" alt="${esc(v.vehicleName)}">` : '<span class="vehicle-choice-icon">Car</span>'}<span><b>${esc(v.vehicleName)}</b><small>${esc(v.vehicleNumber)}</small></span></button>`).join("")}</div><input name="vehicleId" type="hidden" value="">`
    : '<p class="field-note">No vehicles are currently available for a new rental.</p><input name="vehicleId" type="hidden">';
  document.body.innerHTML = shell(
    "Create a rental",
    form(
      "Customer, vehicle & handover",
      `${input("customerName", "Customer name")}${input("phone", "Phone number", "tel", "placeholder='Enter 10-digit mobile number'")}${input("alternatePhone", "Alternate phone", "tel", "placeholder='Enter 10-digit alternate mobile number'")}${input("aadhaarNumber", "Aadhaar number", "text", "placeholder='Enter 12-digit Aadhaar number'")}${input("drivingLicenseNumber", "Driving licence", "text", "placeholder='TS-09-2023-1234567'")}<label>Address<textarea name=address></textarea></label><div class="vehicle-picker-field"><span class="field-label">Available vehicle</span>${vehicleChoices}</div><label class="plan-field">Plan<select name=plan><option value=6>6 Hours</option><option value=12>12 Hours</option><option value=24>1 Day</option><option value=48>2 Days</option><option value=custom>Custom Days</option></select><small id="plan-rate" class="plan-rate" aria-live="polite"></small></label><label id=custom hidden>Custom days<input name=customDays type=number min=1></label>${input("startDateTime", "Start date & time", "datetime-local", `value="${localDateTimeValue()}"`)}${input("startingOdometer", "Starting odometer", "number")}${input("fuelRangeGiven", "Fuel range at start", "number")}${input("depositVehicleName", "Deposit two-wheeler name")}${input("depositVehicleNumber", "Deposit two-wheeler number")}`,
      "Hand over vehicle",
    ),
  );
  attach();
  formats();
  const f = document.getElementById("main-form");
  const planRate = document.getElementById("plan-rate");
  const updatePlanRate = () => {
    const vehicle = vs.find((item) => item._id === f.vehicleId.value);
    if (!vehicle)
      return (planRate.textContent = "Select a vehicle to see its rate.");
    const selectedPlan = f.plan.value;
    const pricing = vehicle.pricing || {};
    let amount, label;
    if (selectedPlan === "6") {
      amount = pricing.sixHours;
      label = "6-hour rate";
    } else if (selectedPlan === "12") {
      amount = pricing.twelveHours;
      label = "12-hour rate";
    } else if (selectedPlan === "24") {
      amount = pricing.twentyFourHours;
      label = "1-day rate";
    } else {
      const days = Number(
        f.customDays.value || (selectedPlan === "48" ? 2 : 0),
      );
      amount = days ? Number(pricing.twentyFourHours || 0) * days : null;
      label = days ? `${days}-day rate` : "Enter custom days";
    }
    planRate.textContent =
      amount === null
        ? label
        : `${label}: ${money(amount)} for ${vehicle.vehicleName}`;
  };
  f.querySelectorAll(".vehicle-choice").forEach(
    (choice) =>
      (choice.onclick = () => {
        f.vehicleId.value = choice.dataset.id;
        f.querySelectorAll(".vehicle-choice").forEach((item) => {
          const selected = item === choice;
          item.classList.toggle("selected", selected);
          item.setAttribute("aria-checked", selected);
        });
        updatePlanRate();
      }),
  );
  const customDays = f.customDays,
    customField = document.getElementById("custom");
  const toggleCustomDays = () => {
    const isCustomPlan = f.plan.value === "custom";
    customField.hidden = !isCustomPlan;
    customDays.disabled = !isCustomPlan;
    customDays.required = isCustomPlan;
    if (!isCustomPlan) customDays.value = "";
  };
  f.plan.onchange = () => {
    toggleCustomDays();
    updatePlanRate();
  };
  customDays.oninput = updatePlanRate;
  toggleCustomDays();
  updatePlanRate();
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (!f.vehicleId.value) return alert("Please select an available vehicle.");
    const d = Object.fromEntries(new FormData(f));
    d.phone = d.phone.replace(/\D/g, "");
    d.aadhaarNumber = d.aadhaarNumber.replace(/\D/g, "");
    d.plan = d.plan === "custom" ? d.customDays * 24 : d.plan;
    try {
      await request("/rentals", { method: "POST", body: JSON.stringify(d) });
      location.href = "take-vehicle.html";
    } catch (x) {
      alert(x.message);
    }
  };
};

returns = async function () {
  const rs = (await request("/rentals?status=ACTIVE")).data;
  document.body.innerHTML = shell(
    "Vehicle returns",
    `<section class="panel returns-panel"><h2>Active rentals</h2><p class="field-note">Select a rental to view its handover details.</p>${rs.map((r, index) => `<article class="rental-list rental-detail-trigger" data-index="${index}" tabindex="0" role="button"><div><b>${esc(r.customerId.fullName)} - ${esc(r.vehicleId.vehicleName)}</b><small>Mobile: ${esc(formatMobile(r.customerId.mobile))}</small></div><button class="primary finish" data-id="${r._id}" data-odo="${r.startingOdometer}">Take vehicle</button></article>`).join("") || '<p class="empty">No active rentals.</p>'}</section>`,
  );
  attach();
  document.querySelectorAll(".rental-detail-trigger").forEach((row) => {
    const openDetails = () =>
      activeRentalDetails(rs[Number(row.dataset.index)]);
    row.onclick = openDetails;
    row.onkeydown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDetails();
      }
    };
  });
  document.querySelectorAll(".finish").forEach(
    (button) =>
      (button.onclick = (event) => {
        event.stopPropagation();
        finish(button.dataset.id, Number(button.dataset.odo));
      }),
  );
};

function activeRentalDetails(rental) {
  const start = new Date(rental.startDateTime);
  const scheduledReturn = new Date(
    start.getTime() + Number(rental.plan) * 60 * 60 * 1000,
  );
  const difference = scheduledReturn.getTime() - Date.now();
  const minutes = Math.round(Math.abs(difference) / 60000);
  const remainingTime =
    difference >= 0
      ? `Remaining: ${Math.floor(minutes / 60)}h ${minutes % 60}m`
      : `Overdue by ${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  const customer = rental.customerId || {},
    vehicle = rental.vehicleId || {};
  customer.mobile = formatMobile(customer.mobile);
  customer.alternateMobile = formatMobile(customer.alternateMobile);
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal rental-details-modal"><section class="panel rental-details-panel"><button class="close" type="button" aria-label="Close">&times;</button><div class="rental-details-heading"><div><p class="eyebrow">ACTIVE RENTAL</p><h2>${esc(customer.fullName || "Customer")}</h2><small>${esc(rental.rentalId || "")}</small></div><span class="rental-time-status ${difference >= 0 ? "on-time" : "overdue"}">${remainingTime}</span></div><section class="rental-details-section"><h3>Customer details</h3><dl class="rental-details-grid"><div><dt>Customer name</dt><dd>${esc(customer.fullName || "—")}</dd></div><div><dt>Mobile number</dt><dd>${esc(customer.mobile || "—")}</dd></div><div><dt>Temporary mobile</dt><dd>${esc(customer.alternateMobile || "Not provided")}</dd></div><div><dt>Address</dt><dd>${esc(customer.address || "Not provided")}</dd></div></dl></section><section class="rental-details-section"><h3>Vehicle & handover</h3><dl class="rental-details-grid"><div><dt>Vehicle name</dt><dd>${esc(vehicle.vehicleName || "—")}</dd></div><div><dt>Vehicle number</dt><dd>${esc(vehicle.vehicleNumber || "—")}</dd></div><div><dt>Starting odometer</dt><dd>${rental.startingOdometer} km</dd></div><div><dt>Fuel range at handover</dt><dd>${rental.fuelRangeGiven} km</dd></div><div><dt>Taken time</dt><dd>${date(rental.startDateTime)}</dd></div><div><dt>Plan</dt><dd>${plan(rental.plan)}</dd></div><div><dt>Scheduled return</dt><dd>${date(scheduledReturn)}</dd></div><div><dt>Deposit vehicle</dt><dd>${esc(rental.depositVehicleName || "—")} · ${esc(rental.depositVehicleNumber || "—")}</dd></div></dl></section><div class="rental-details-actions"><button class="primary open-return">Take vehicle</button></div></section></div>`,
  );
  const modal = document.querySelector(".rental-details-modal");
  modal.querySelector(".close").onclick = () => modal.remove();
  modal.querySelector(".open-return").onclick = () => {
    modal.remove();
    finish(rental._id, Number(rental.startingOdometer));
  };
  modal.onclick = (event) => {
    if (event.target === modal) modal.remove();
  };
}

finish = function (id, odo) {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="modal"><section class="panel return-modal"><button class="close" type="button" aria-label="Close">&times;</button><form id="return-form" class="form-grid"><h3 class="return-details-title">Return Details</h3>${input("actualReturn", "Return Date & Time", "datetime-local", `value="${localDateTimeValue()}"`)}${input("endingOdometer", "Ending Odometer Reading", "number", `min="${odo + 1}" placeholder="Enter greater than ${odo}"`)}${input("fuelRangeReturned", "Remaining Fuel Range", "number", "min=0")}${input("damageCharges", "Damage Cost", "number", "min=0 value=0")}<label id="damage-part-field" hidden>Damaged part name<input name="remarks" type="text" placeholder="Enter damaged part name"></label>${input("challanCharges", "Challan / fine amount", "number", "min=0 value=0")}${input("discount", "Discount", "number", "min=0 value=0")}<section id="calculation-preview" class="calculation-preview"><div class="calculation-preview-head"><strong>Live Bill Preview</strong><small>Enter return details to calculate</small></div><div class="calculation-preview-empty">The final amount will appear here before completion.</div></section><label>Payment Method<select name="paymentMethod" required><option value="" selected disabled>Select one</option><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option><option>Other</option></select></label><label id="payment-details-field"><span id="payment-details-label">Payment Details</span><input name="paymentDetails" type="text" placeholder="Enter payment reference, if any"></label><label>Received By<input name="receivedBy" type="text" placeholder="Enter staff name"></label><label class="check"><input name="depositVehicleReturned" type="checkbox" required> Deposit vehicle returned</label><div class="form-actions return-actions"><button class="primary">Complete return</button></div></form></section></div>`,
  );
  const returnForm = document.getElementById("return-form"),
    paymentMethod = returnForm.paymentMethod,
    paymentDetails = returnForm.paymentDetails,
    paymentDetailsLabel = document.getElementById("payment-details-label");
  const damagePartField = document.getElementById("damage-part-field"),
    damagePart = returnForm.remarks;
  const toggleDamagePart = () => {
    const hasDamage = Number(returnForm.damageCharges.value || 0) > 0;
    damagePartField.hidden = !hasDamage;
    damagePart.disabled = !hasDamage;
    damagePart.required = hasDamage;
    if (!hasDamage) damagePart.value = "";
  };
  returnForm.damageCharges.oninput = toggleDamagePart;
  toggleDamagePart();
  const togglePaymentDetails = () => {
    const isUpi = paymentMethod.value === "UPI";
    paymentDetailsLabel.textContent = isUpi ? "UTR Number" : "Payment Details";
    paymentDetails.placeholder = isUpi
      ? "Enter UTR number"
      : "Enter payment reference, if any";
    paymentDetails.required = isUpi;
  };
  paymentMethod.onchange = togglePaymentDetails;
  togglePaymentDetails();
  const calculationPreview = document.getElementById("calculation-preview");
  const previewMoney = (amount) => money(Number(amount || 0));
  const showPreviewMessage = (message) => {
    calculationPreview.innerHTML = `<div class="calculation-preview-head"><strong>Live Bill Preview</strong><small>Enter return details to calculate</small></div><div class="calculation-preview-empty">${message}</div>`;
  };
  let previewTimer;
  const updatePreview = async () => {
    const d = Object.fromEntries(new FormData(returnForm));
    if (!d.actualReturn || !d.endingOdometer || d.fuelRangeReturned === "") {
      showPreviewMessage(
        "Enter return time, ending odometer, and fuel range to calculate.",
      );
      return;
    }
    try {
      const bill = (
        await request(`/rentals/${id}/preview`, {
          method: "POST",
          body: JSON.stringify(d),
        })
      ).data;
      calculationPreview.innerHTML = `<div class="calculation-preview-head"><strong>Live Bill Preview</strong><small>${bill.durationHours} rental hours &middot; ${bill.distanceTravelled} km travelled</small></div><dl class="bill-breakdown bill-two-columns"><div class="bill-column"><div><dt>Base rental</dt><dd>${previewMoney(bill.baseRent)}</dd></div><div><dt>Fuel used / charge</dt><dd>${bill.fuelUsed} km / ${previewMoney(bill.fuelCharges)}</dd></div><div><dt>Late charges</dt><dd>${previewMoney(bill.extraHourCharges)}</dd></div></div><div class="bill-column"><div><dt>Damage cost</dt><dd>${previewMoney(bill.damageCharges)}</dd></div><div><dt>Challan / fine</dt><dd>${previewMoney(bill.challanCharges)}</dd></div><div><dt>Discount</dt><dd>- ${previewMoney(bill.discount)}</dd></div></div><div class="bill-total"><dt>Final payable amount</dt><dd>${previewMoney(bill.finalBill)}</dd></div></dl>`;
    } catch (error) {
      showPreviewMessage(error.message);
    }
  };
  [
    returnForm.actualReturn,
    returnForm.endingOdometer,
    returnForm.fuelRangeReturned,
    returnForm.damageCharges,
    returnForm.challanCharges,
    returnForm.discount,
  ].forEach((field) =>
    field.addEventListener("input", () => {
      clearTimeout(previewTimer);
      previewTimer = setTimeout(updatePreview, 150);
    }),
  );
  document.querySelector(".return-modal .close").onclick = () =>
    document.querySelector(".modal").remove();
  returnForm.onsubmit = async (e) => {
    e.preventDefault();
    try {
      const d = Object.fromEntries(new FormData(returnForm));
      d.depositVehicleReturned = true;
      const r = await request(`/rentals/${id}/complete`, {
        method: "POST",
        body: JSON.stringify(d),
      });
      const m = `Hello ${r.data.customerId.fullName},\n\nThank you for choosing ${JSON.parse(localStorage.getItem("driveaura_user") || "{}").businessName || "DriveAura"}.\n\nYour rental return has been completed successfully.\nVehicle: ${r.data.vehicleId.vehicleName} (${r.data.vehicleId.vehicleNumber})\nInvoice: ${r.data.invoiceId}\nTotal paid: ${money(r.data.finalBill)}\nPayment method: ${r.data.paymentMethod}\n\nYour detailed PDF invoice is ready. Our team will share it with you shortly.\n\nWe look forward to serving you again.`;
      document.body.innerHTML = shell(
        "Rental completed",
        `<section class="panel"><h2>Rental completed successfully</h2><div class="completion-actions"><a class="primary button" href="dashboard.html">Home</a><a class="primary button" target="_blank" href="https://wa.me/91${r.data.customerId.mobile}?text=${encodeURIComponent(m)}">WhatsApp</a><a class="primary button" href="${API}/invoices/${r.data._id}/download">Download Invoice</a></div></section>`,
      );
      attach();
    } catch (x) {
      alert(x.message);
    }
  };
};

dashboard = async function () {
  const d = (await request("/dashboard")).data;
  document.body.innerHTML = shell(
    "Good morning",
    `<section class="hero"><div><p>Keep your fleet moving smoothly.</p><a class="primary button" href="give-vehicle.html">Create a rental &rarr;</a></div><a class="hero-orb active-rentals-link" href="take-vehicle.html" aria-label="View ${d.active} active rentals">${d.active}<small>active rentals</small></a></section><section class="stats"><article><small>Fleet vehicles</small><strong>${d.vehicles}</strong></article><article><small>Active rentals</small><strong>${d.active}</strong></article><article><small>Completed this month</small><strong>${d.completed}</strong></article><article><small>Collected this month</small><strong>${money(d.revenue)}</strong></article></section><section class="panel"><h2>Quick actions</h2><div class="action-grid"><a href="add-vehicle.html"><b>Add a vehicle</b><span>Grow your available fleet</span></a><a href="take-vehicle.html"><b>Take a vehicle</b><span>Complete a return and bill</span></a><a href="vehicle-status.html"><b>Vehicle status</b><span>Review availability</span></a></div></section>`,
  );
  attach();
};

status = async function () {
  const vs = (await request("/vehicles")).data;
  document.body.innerHTML = shell(
    "Vehicle status",
    `<div class="toolbar"><p>Review fleet availability.</p><label>Filter <select id="f"><option>All</option><option>Available</option><option>Not Available</option></select></label></div><section class="vehicle-grid" id="list"></section>`,
  );
  attach();
  const render = () => {
    const items = vs.filter(
      (v) =>
        f.value === "All" ||
        (f.value === "Available" && v.status === "AVAILABLE") ||
        (f.value === "Not Available" && v.status !== "AVAILABLE"),
    );
    list.innerHTML =
      items
        .map(
          (v) =>
            `<article class="vehicle-card vehicle-status-card"><div class="vehicle-card-top">${thumb(v)}<span class="badge ${v.status.toLowerCase()}">${esc(v.status)}</span></div><h2>${esc(v.vehicleName)}</h2><p>${esc(v.vehicleNumber)} &middot; ${esc(v.vehicleType)}</p></article>`,
        )
        .join("") || '<p class="empty">No matching vehicles.</p>';
  };
  f.onchange = render;
  render();
};

// Keep direct WhatsApp chat separate from PDF sharing so no WhatsApp account setup is required.
const decorateInvoiceShareActions = () =>
  document
    .querySelectorAll(
      '.completion-actions a[href*="/invoices/"][href$="/download"]',
    )
    .forEach((link) => {
      if (link.dataset.shareLabelApplied) return;
      link.dataset.shareLabelApplied = "true";
      link.innerHTML =
        '<span class="invoice-share-icon" aria-hidden="true">&#9742;</span> Download &amp; Share Invoice';
    });
new MutationObserver(decorateInvoiceShareActions).observe(document.body, {
  childList: true,
  subtree: true,
});

document.addEventListener("click", async (event) => {
  const invoiceLink = event.target.closest(
    '.completion-actions a[href*="/invoices/"][href$="/download"]',
  );
  if (!invoiceLink) return;
  event.preventDefault();
  const originalLabel = invoiceLink.textContent;
  invoiceLink.textContent = "Preparing PDF...";
  invoiceLink.style.pointerEvents = "none";
  try {
    const response = await fetch(invoiceLink.href, {
      headers: { Authorization: "Bearer " + token() },
    });
    if (!response.ok) throw new Error("Unable to prepare the invoice PDF.");
    const file = new File([await response.blob()], "rental-invoice.pdf", {
      type: "application/pdf",
    });
    const shareData = {
      title: "Rental invoice",
      text: "Please find your rental invoice attached.",
      files: [file],
    };
    if (navigator.canShare?.(shareData)) {
      await navigator.share(shareData);
    } else {
      const download = document.createElement("a");
      download.href = URL.createObjectURL(file);
      download.download = file.name;
      document.body.appendChild(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(download.href), 1000);
      alert(
        "Invoice PDF downloaded. You can print it or attach it in WhatsApp.",
      );
    }
  } catch (error) {
    if (error.name !== "AbortError") alert(error.message);
  } finally {
    invoiceLink.textContent = originalLabel;
    invoiceLink.style.pointerEvents = "";
  }
});

async function auth(page) {
  document.body.innerHTML = `<div class=auth><section><a class=brand href=login.html>DriveAura</a><p class=eyebrow>CAR RENTAL OPERATIONS</p><h1>${page === "register" ? "Set up your rental business." : "Welcome back."}</h1><form id=auth-form>${page === "register" ? `${input("businessName", "Business name")}${input("ownerName", "Owner name")}${input("email", "Email", "email")}${input("mobile", "Mobile number", "tel")}` : ""}${input("username", "Username")}${input("password", "Password", "password", "minlength=8")}<button class=primary>${page === "register" ? "Create workspace" : "Sign in"}</button></form><p>${page === "register" ? "Already registered? <a href=login.html>Sign in</a>" : "New to DriveAura? <a href=register.html>Create your workspace</a>"}</p></section></div>`;
  document.getElementById("auth-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      let d = await request(`/auth/${page}`, {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
      });
      localStorage.setItem("driveaura_token", d.token);
      localStorage.setItem("driveaura_user", JSON.stringify(d.data));
      location.href = "dashboard.html";
    } catch (x) {
      alert(x.message);
    }
  };
}
let route = location.pathname.split("/").pop();
if (["login.html", "register.html", ""].includes(route)) {
  auth(route === "register.html" ? "register" : "login");
} else if (!token()) {
  location.href = "login.html";
} else
  (
    ({
      "dashboard.html": dashboard,
      "add-vehicle.html": fleet,
      "give-vehicle.html": newRental,
      "take-vehicle.html": returns,
      "vehicle-status.html": status,
      "rental-history.html": () => history(),
      "customer-history.html": () => history(true),
      "rental-details.html": () => details(),
      "customer-profile.html": () => details(true),
    })[route] || dashboard
  )().catch((e) => alert(e.message));
