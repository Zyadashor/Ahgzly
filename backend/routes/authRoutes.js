const express = require("express");

const router = express.Router();

const { login } = require("../controllers/authController");

// Owner Login
router.post("/login", login);

module.exports = router;