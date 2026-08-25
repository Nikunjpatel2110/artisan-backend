const crypto = require("crypto");
const User = require("../models/User");
exports.requireUser = async (req, res, next) => {
  try {
    const token = req.header("authorization")?.replace("Bearer ", "");
    if (!token)
      return res.status(401).json({ message: "Please sign in to continue." });
    const [payload, signature] = token.split(".");
    const expected = crypto
      .createHmac("sha256", process.env.JWT_SECRET)
      .update(payload)
      .digest("base64url");
    if (
      !signature ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    )
      throw new Error();
    const session = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (session.exp < Date.now()) throw new Error();
    const user = await User.findById(session.sub);
    if (!user) return res.status(401).json({ message: "Account not found." });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid sign-in session." });
  }
};
exports.requireRole = (role) => (req, res, next) =>
  req.user.roles.includes(role) || req.user.roles.includes("Admin")
    ? next()
    : res
        .status(403)
        .json({ message: "You do not have permission for this action." });
