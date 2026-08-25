const Product = require("../models/Product");
const Vendor = require("../models/Vendor");
const Review = require("../models/Review");
const ownVendor = (userId) => Vendor.findOne({ userId });
exports.list = async (_req, res) =>
  res.json(
    await Product.find()
      .populate({ path: "vendorId", select: "storeName logo" })
      .sort({ createdAt: -1 }),
  );
exports.byVendor = async (req, res) =>
  res.json(
    await Product.find({ vendorId: req.params.vendorId }).sort({
      createdAt: -1,
    }),
  );
exports.mine = async (req, res) => {
  const vendor = await ownVendor(req.user._id);
  if (!vendor) return res.status(404).json({ message: "Store not found." });
  res.json(
    await Product.find({ vendorId: vendor._id }).sort({ createdAt: -1 }),
  );
};
exports.getOne = async (req, res) => {
  const product = await Product.findById(req.params.id).populate({
    path: "vendorId",
    select: "storeName logo description",
  });
  if (!product) return res.status(404).json({ message: "Product not found." });
  const reviews = await Review.find({ productId: product._id })
    .populate("buyerId", "name")
    .sort({ createdAt: -1 });
  const averageRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;
  res.json({ product, reviews, averageRating });
};
exports.create = async (req, res) => {
  const vendor = await ownVendor(req.user._id);
  if (!vendor)
    return res.status(403).json({ message: "Create your store first." });
  const product = await Product.create({ ...req.body, vendorId: vendor._id });
  res.status(201).json({ message: "Product added.", product });
};
exports.update = async (req, res) => {
  const vendor = await ownVendor(req.user._id);
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, vendorId: vendor?._id },
    req.body,
    { new: true, runValidators: true },
  );
  if (!product)
    return res
      .status(404)
      .json({ message: "Product not found in your store." });
  res.json({ message: "Product updated.", product });
};
exports.remove = async (req, res) => {
  const vendor = await ownVendor(req.user._id);
  const product = await Product.findOneAndDelete({
    _id: req.params.id,
    vendorId: vendor?._id,
  });
  if (!product)
    return res
      .status(404)
      .json({ message: "Product not found in your store." });
  res.json({ message: "Product deleted." });
};
