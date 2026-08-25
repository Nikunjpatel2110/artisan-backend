const Product = require("../models/Product");
const Order = require("../models/Order");
exports.create = async (req, res) => {
  const { items, shippingAddress } = req.body;
  if (!Array.isArray(items) || !items.length)
    return res.status(400).json({ message: "Your cart is empty." });
  if (
    !shippingAddress?.fullName ||
    !shippingAddress?.line1 ||
    !shippingAddress?.city ||
    !shippingAddress?.postalCode ||
    !shippingAddress?.country
  )
    return res.status(400).json({ message: "Complete the shipping address." });
  const ids = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids } });
  if (products.length !== ids.length)
    return res
      .status(400)
      .json({ message: "One or more products are unavailable." });
  const savedItems = items.map((i) => {
    const p = products.find((x) => String(x._id) === i.productId);
    const quantity = Math.max(1, Number(i.quantity) || 1);
    return {
      productId: p._id,
      vendorId: p.vendorId,
      name: p.name,
      image: p.image,
      price: p.price,
      quantity,
    };
  });
  const totalAmount = savedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const payouts = {};
  savedItems.forEach((i) => {
    payouts[i.vendorId] =
      (payouts[i.vendorId] || 0) + i.price * i.quantity * 0.95;
  });
  const order = await Order.create({
    buyerId: req.user._id,
    items: savedItems,
    shippingAddress,
    totalAmount,
    platformFee: totalAmount * 0.05,
    vendorPayouts: Object.entries(payouts).map(([vendorId, amount]) => ({
      vendorId,
      amount,
    })),
  });
  res.status(201).json({
    message: "Order placed. Payment is simulated for this project.",
    order,
  });
};
exports.mine = async (req, res) =>
  res.json(await Order.find({ buyerId: req.user._id }).sort({ createdAt: -1 }));
