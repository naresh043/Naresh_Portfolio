import { Router } from "express";
import rateLimit from "express-rate-limit";
import { ContactMessage } from "../models/ContactMessage.js";
import { verifyAdmin } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { validateObjectId } from "../middleware/validateObjectId.js";
import { contactSchema, contactStatusSchema } from "../validators/schemas.js";
import { hashIp } from "../utils/hash.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: {
    message:
      "Too many messages sent recently. Please try again in a few minutes.",
  },
});

router.post(
  "/",
  contactLimiter,
  validateBody(contactSchema),
  asyncHandler(async (req, res) => {
    const { botcheck, name, contact, subject, message } = req.validated;
    if (botcheck) {
      return res.status(200).json({ ok: true, ignored: true });
    }

    const saved = await ContactMessage.create({
      name,
      contact,
      subject,
      message,
      emailSent: false, // Never trust unauthenticated client claims about email delivery
      ipHash: hashIp(req),
    });

    return res.status(201).json({
      ok: true,
      id: saved._id,
      createdAt: saved.createdAt,
    });
  })
);

router.get(
  "/",
  verifyAdmin,
  asyncHandler(async (_req, res) => {
    const [messages, unreadCount] = await Promise.all([
      ContactMessage.find().sort({ createdAt: -1 }).lean(),
      ContactMessage.countDocuments({ status: "new" }),
    ]);
    res.json({ messages, unreadCount });
  })
);

router.patch(
  "/:id/status",
  verifyAdmin,
  validateObjectId("id"),
  validateBody(contactStatusSchema),
  asyncHandler(async (req, res) => {
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.validated.status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Message not found" });
    }
    return res.json({ messageItem: updated });
  })
);

router.delete(
  "/:id",
  verifyAdmin,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const deleted = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Message not found" });
    }
    return res.json({ deleted: true, id: req.params.id });
  })
);

export default router;
