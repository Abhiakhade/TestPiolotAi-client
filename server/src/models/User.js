import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      default: "",
    },
    firebaseUid: {
      type: String,
      default: "",
      index: true,
    },
    avatarUrl: {
      type: String,
      default: "",
    },
    provider: {
      type: String,
      enum: ["local", "google", "firebase"],
      default: "local",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    plan: {
      type: String,
      enum: ["free", "pro"],
      default: "free",
    },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);
