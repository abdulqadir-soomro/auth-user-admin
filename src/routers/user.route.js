const express = require("express");
const { getProfile, getAllUsers } = require("../controllers/user.controller");
const authenticateToken = require("../middleware/auth.middlleware");
const requireRole = require("../middleware/role.middleware");

const router = express.Router();

router.get("/me", authenticateToken, getProfile);
router.get("/", authenticateToken, requireRole("admin"), getAllUsers);

module.exports = router;
