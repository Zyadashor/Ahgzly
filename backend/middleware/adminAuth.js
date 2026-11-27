const crypto = require("crypto");

const adminAuth = (req, res, next) => {
  const adminKey = req.headers["x-admin-key"];
  const secretKey = process.env.ADMIN_SECRET_KEY;

  // Debug
  console.log(
    "Admin middleware secret loaded:",
    Boolean(secretKey)
  );
  console.log("Admin key received:", typeof adminKey === "string");

  // Check server configuration
  if (!secretKey) {
    return res.status(500).json({
      success: false,
      message: "Admin authentication is not configured."
    });
  }

  // Check admin key
  if (
    typeof adminKey !== "string" ||
    adminKey.length !== secretKey.length ||
    !crypto.timingSafeEqual(
      Buffer.from(adminKey),
      Buffer.from(secretKey)
    )
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized access."
    });
  }

  // Authorized
  console.log("Admin authenticated successfully.");

  next();
};

module.exports = adminAuth;