import mongoose from "mongoose";

const postVoteSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    voterHash: { type: String, required: true },
    type: { type: String, enum: ["agree", "disagree"], required: true },
  },
  { timestamps: true }
);

postVoteSchema.index({ postId: 1, voterHash: 1 }, { unique: true });

export const PostVote = mongoose.model("PostVote", postVoteSchema);
