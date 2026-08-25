const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const orderRoutes = require("./routes/orders");
const reviewRoutes = require("./routes/reviews");

require("dotenv").config();

const app = express();

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
).split(",");
app.use(
  cors({ origin: allowedOrigins, methods: ["GET", "POST", "PUT", "DELETE"] }),
);
app.use(express.json());

app.use("/", (req, res) => {
  res.send("Welcome to the backend API");
});
app.use("/products", productRoutes);
app.use("/users", userRoutes);
app.use("/vendors", vendorRoutes);
app.use("/orders", orderRoutes);
app.use("/reviews", reviewRoutes);

if (!process.env.MONGO_URI) {
  console.error(
    "MONGO_URI is missing. Add it to backend/.env before starting the server.",
  );
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error(
    "JWT_SECRET is missing. Add it to backend/.env before starting the server.",
  );
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
    console.log("MongoDB Connected");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });
