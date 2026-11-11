const Business = require("../models/Business");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");
const generateId = require("../utils/generateId");
const publicBusiness = (b) => ({
  businessId: b.businessId,
  businessName: b.businessName,
  ownerName: b.ownerName,
  username: b.username,
  email: b.email,
  mobile: b.mobile,
});

exports.registerBusiness = async (req, res, next) => {
  try {
    const { businessName, ownerName, username, email, mobile, password } =
      req.body;
    if (
      ![businessName, ownerName, username, email, mobile, password].every(
        Boolean,
      )
    )
      return res
        .status(422)
        .json({ success: false, message: "All fields are required." });
    if (!/^\d{10}$/.test(mobile) || password.length < 8)
      return res
        .status(422)
        .json({
          success: false,
          message:
            "Use a 10-digit mobile number and a password of at least 8 characters.",
        });
    const exists = await Business.exists({
      $or: [
        { username: username.toLowerCase() },
        { email: email.toLowerCase() },
        { mobile },
      ],
    });
    if (exists)
      return res
        .status(409)
        .json({
          success: false,
          message: "Username, email, or mobile is already registered.",
        });
    const business = await Business.create({
      businessId: await generateId("business", "BUS"),
      businessName,
      ownerName,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      mobile,
      password: await bcrypt.hash(password, 12),
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Your DriveAura workspace is ready.",
        token: generateToken({ businessId: business._id }),
        data: publicBusiness(business),
      });
  } catch (error) {
    next(error);
  }
};
exports.loginBusiness = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const business = await Business.findOne({
      username: String(username).toLowerCase(),
    });
    if (!business || !(await bcrypt.compare(password || "", business.password)))
      return res
        .status(401)
        .json({ success: false, message: "Invalid username or password." });
    res.json({
      success: true,
      message: "Welcome back.",
      token: generateToken({ businessId: business._id }),
      data: publicBusiness(business),
    });
  } catch (error) {
    next(error);
  }
};
exports.getProfile = (req, res) =>
  res.json({ success: true, data: publicBusiness(req.business) });
