import mongoose, { Model, Schema, type InferSchemaType } from "mongoose";

const StampSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    aspectRatio: {
      type: String,
      enum: ["4:5", "3:4", "1:1", "5:4"],
      required: true,
    },
    perfSize: {
      type: Number,
      required: true,
      min: 6,
      max: 20,
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true,
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    likeCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

StampSchema.index({ createdAt: -1 });

export type StampDocument = InferSchemaType<typeof StampSchema>;

const StampModel: Model<StampDocument> =
  (mongoose.models.Stamp as Model<StampDocument>) ||
  mongoose.model<StampDocument>("Stamp", StampSchema);

export default StampModel;
