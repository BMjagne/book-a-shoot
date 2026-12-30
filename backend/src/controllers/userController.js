import { User } from "../models/User.js";

const ALLOWED_ROLES = new Set(["client", "admin"]);

export const listUsers = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.role) {
      if (!ALLOWED_ROLES.has(req.query.role)) {
        return res
          .status(400)
          .json({ message: "Invalid role filter. Use 'client' or 'admin'" });
      }
      filter.role = req.query.role;
    }

    if (req.query.search?.trim()) {
      const escaped = req.query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter)
      .select("_id name email phone role createdAt")
      .sort({ name: 1 });

    return res.json({ users });
  } catch (err) {
    next(err);
  }
};