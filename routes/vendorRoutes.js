const router = require("express").Router();
const c = require("../controllers/vendorController");
const { requireUser } = require("../middleware/auth");
router.post("/become-seller", requireUser, c.becomeSeller);
router.get("/me", requireUser, c.myStore);
router.get("/analytics", requireUser, c.analytics);
module.exports = router;
