const router = require("express").Router();
const c = require("../controllers/orderController");
const { requireUser } = require("../middleware/auth");
router.post("/", requireUser, c.create);
router.get("/mine", requireUser, c.mine);
module.exports = router;
