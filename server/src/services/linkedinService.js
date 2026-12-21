import { LinkedInUpdate } from "../models/LinkedInUpdate.js";
import { deleteFromCloudinary } from "../utils/cloudinaryUpload.js";

export async function getPublishedLinkedInUpdates({ category } = {}) {
  const filter = { isPublished: true };
  if (category && typeof category === "string" && category !== "All") {
    filter.category = category;
  }

  return LinkedInUpdate.find(filter)
    .select("-imagePublicId -__v")
    .sort({ isFeatured: -1, displayOrder: 1, publishedAt: -1, createdAt: -1 })
    .lean();
}

export async function getAllLinkedInUpdates() {
  return LinkedInUpdate.find()
    .select("-__v")
    .sort({ isFeatured: -1, displayOrder: 1, publishedAt: -1, createdAt: -1 })
    .lean();
}

export async function createLinkedInUpdate(payload) {
  const doc = await LinkedInUpdate.create({
    ...payload,
    publishedAt: payload.publishedAt || new Date(),
  });
  return doc;
}

export async function updateLinkedInUpdate(id, patch) {
  const existing = await LinkedInUpdate.findById(id);
  if (!existing) return null;

  if (
    patch.imagePublicId !== undefined &&
    existing.imagePublicId &&
    patch.imagePublicId !== existing.imagePublicId
  ) {
    await deleteFromCloudinary(existing.imagePublicId, "image");
  }

  Object.assign(existing, patch);
  await existing.save();
  return existing;
}

export async function reorderLinkedInUpdates(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const ops = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: item.displayOrder } },
    },
  }));
  await LinkedInUpdate.bulkWrite(ops);
  return getAllLinkedInUpdates();
}

export async function deleteLinkedInUpdate(id) {
  const doc = await LinkedInUpdate.findByIdAndDelete(id);
  if (!doc) return null;
  if (doc.imagePublicId) {
    await deleteFromCloudinary(doc.imagePublicId, "image");
  }
  return doc;
}
