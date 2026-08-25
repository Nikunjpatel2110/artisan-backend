const router = require("express").Router();
const c = require("../controllers/reviewController");
const { requireUser } = require("../middleware/auth");
router.post("/", requireUser, c.create);
module.exports = router;
