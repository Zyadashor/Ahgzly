const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Owner Login
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required."
      });
    }

    const adminUsername = process.env.ADMIN_USERNAME;
    const passwordHash = process.env.ADMIN_PASSWORD_HASH;
    const jwtSecret = process.env.JWT_SECRET;
    console.log("Auth config:", {
  username: Boolean(adminUsername),
  passwordHash: Boolean(passwordHash),
  jwtSecret: Boolean(jwtSecret)
    });

    if (!adminUsername || !passwordHash || !jwtSecret) {
      return res.status(500).json({
        success: false,
        message: "Authentication is not configured."
      });
    }

    const validUsername = username === adminUsername;
    const validPassword = await bcrypt.compare(
      password,
      passwordHash
    );

    if (!validUsername || !validPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password."
      });
    }

    const token = jwt.sign(
      {
        role: "OWNER"
      },
      jwtSecret,
      {
        subject: "owner",
        expiresIn: "8h"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        username: adminUsername,
        role: "OWNER",
        token
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { login };