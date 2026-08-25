const Review = require("../models/Review");
const Order = require("../models/Order");
exports.create = async (req, res) => {
  const { productId, rating, comment } = req.body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment)
    return res
      .status(400)
      .json({ message: "Provide a 1–5 star rating and review." });
  if (
    !(await Order.exists({
      buyerId: req.user._id,
      "items.productId": productId,
    }))
  )
    return res
      .status(403)
      .json({ message: "Only verified buyers can review this product." });
  const review = await Review.findOneAndUpdate(
    { buyerId: req.user._id, productId },
    { rating, comment },
    { upsert: true, new: true, runValidators: true },
  );
  res.status(201).json({ message: "Review saved.", review });
};
