const Vendor = require("../models/Vendor");
const User = require("../models/User");
const Order = require("../models/Order");
exports.becomeSeller = async (req, res) => {
  const { storeName, description, logo } = req.body;
  if (!storeName)
    return res.status(400).json({ message: "Store name is required." });
  let vendor = await Vendor.findOne({ userId: req.user._id });
  if (vendor) return res.json({ message: "You already have a store.", vendor });
  vendor = await Vendor.create({
    userId: req.user._id,
    storeName,
    description,
    logo,
  });
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { roles: "Vendor" },
  });
  const user = await User.findById(req.user._id);
  res
    .status(201)
    .json({ message: "Your seller profile is ready.", vendor, user });
};
exports.myStore = async (req, res) =>
  res.json(await Vendor.findOne({ userId: req.user._id }));
exports.analytics = async (req, res) => {
  const vendor = await Vendor.findOne({ userId: req.user._id });
  if (!vendor) return res.status(404).json({ message: "Store not found." });
  const orders = await Order.find({
    "items.vendorId": vendor._id,
    paymentStatus: { $in: ["Paid", "Simulated"] },
  });
  const sales = orders.map((o) => ({
    date: o.createdAt.toISOString().slice(0, 10),
    amount: o.vendorPayouts
      .filter((p) => String(p.vendorId) === String(vendor._id))
      .reduce((s, p) => s + p.amount, 0),
  }));
  res.json({
    totalEarnings: sales.reduce((s, x) => s + x.amount, 0),
    totalOrders: orders.length,
    sales,
  });
};
