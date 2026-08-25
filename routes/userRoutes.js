const router = require("express").Router();
const c = require("../controllers/userController");
const { requireUser } = require("../middleware/auth");
router.post("/register", c.register);
router.post("/login", c.login);
router.get("/me", requireUser, c.me);
module.exports = router;
