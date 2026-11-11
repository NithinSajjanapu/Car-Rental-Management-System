const jwt = require("jsonwebtoken");
const Business = require("../models/Business");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const business = await Business.findById(decoded.businessId).select(
      "-password",
    );

    if (!business) {
      return res.status(401).json({
        success: false,
        message: "Business not found.",
      });
    }

    if (business.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Business account is blocked.",
      });
    }

    req.business = business;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

module.exports = protect;
