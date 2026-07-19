const express = require("express");
const router = express.Router();
const checkAuth = require("../auth/check-auth.controller");
const loginController = require("../auth/login.controller");
const signupController = require("../auth/signup.controller");

router.post("/login", loginController);
router.post("/signup", signupController);
router.post("/is-auth",checkAuth)

module.exports = router;
