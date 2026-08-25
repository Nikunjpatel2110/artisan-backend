const crypto = require("crypto");
const User = require("../models/User");
const hash = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
};
const matches = (password, stored) => {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  return crypto.timingSafeEqual(
    Buffer.from(key, "hex"),
    crypto.scryptSync(password, salt, 64),
  );
};
const token = (user) => {
  const payload = Buffer.from(
    JSON.stringify({ sub: user._id, exp: Date.now() + 7 * 86400000 }),
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
};
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res
      .status(400)
      .json({ message: "Name, email and password are required." });
  if (password.length < 6)
    return res
      .status(400)
      .json({ message: "Use a password with at least 6 characters." });
  if (await User.exists({ email: email.toLowerCase() }))
    return res
      .status(409)
      .json({ message: "An account already exists with that email." });
  const user = await User.create({ name, email, password: hash(password) });
  res.status(201).json({ message: "Account created.", user });
};
exports.login = async (req, res) => {
  const user = await User.findOne({
    email: String(req.body.email || "").toLowerCase(),
  }).select("+password");
  if (!user || !matches(req.body.password || "", user.password))
    return res.status(401).json({ message: "Invalid email or password." });
  res.json({
    message: "Welcome back.",
    user: user.toJSON(),
    token: token(user),
  });
};
exports.me = (req, res) => res.json(req.user);
