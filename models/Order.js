const mongoose = require("mongoose");
const orderSchema = new mongoose.Schema(
  {
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        vendorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Vendor",
          required: true,
        },
        name: String,
        image: String,
        price: Number,
        quantity: { type: Number, min: 1 },
      },
    ],
    shippingAddress: {
      fullName: String,
      line1: String,
      city: String,
      postalCode: String,
      country: String,
    },
    totalAmount: { type: Number, required: true },
    platformFee: { type: Number, required: true },
    vendorPayouts: [
      {
        vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
        amount: Number,
      },
    ],
    status: {
      type: String,
      enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Processing",
    },
    paymentStatus: {
      type: String,
      enum: ["Simulated", "Paid", "Refunded"],
      default: "Simulated",
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("Order", orderSchema);
