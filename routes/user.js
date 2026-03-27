const express = require("express");
const {
  createUser,
  allUsers,
  loginUser,
  logout,
  isAuthenticated,
} = require("../controller/user");
const limiter = require("../utils/ratelimit");

const router = express.Router();

router.post("/", createUser);
router.get("/", allUsers);
router.post("/login", limiter, loginUser);
router.get("/logout", isAuthenticated, logout);
module.exports = router;
