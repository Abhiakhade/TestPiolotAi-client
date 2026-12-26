import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { Scan } from "../models/Scan.js";
import { TestCase } from "../models/TestCase.js";
import { TestResult } from "../models/TestResult.js";

// Firebase Admin initialization
function initFirebaseAdmin() {
  if (getApps().length > 0) return getApp();

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    let serviceAccount;

    try {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch {
      const err = new Error(
        "FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON on the server",
      );
      err.statusCode = 500;
      throw err;
    }

    return initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
  }

  const err = new Error("Firebase Admin is not configured on the server");
  err.statusCode = 500;
  throw err;
}

// Validation schemas
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(6).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatarUrl: z.string().trim().max(2000).optional(),
});

// JWT
function signToken(userId) {
  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Safe user response
function serializeUser(user) {
  return {
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl || "",
    provider: user.provider || "local",
    role: user.role,
    plan: user.plan,
  };
}

// Register
export async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid registration input",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const { name, email, password } = parsed.data;

    const existing = await User.findOne({ email });

    if (existing) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      passwordHash,
      provider: "local",
    });

    const token = signToken(user._id);

    return res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// Normal email/password login
export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Valid email and password are required",
      });
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.passwordHash) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);

    if (!valid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// Firebase / Google login
export async function firebaseAuth(req, res, next) {
  try {
    const {
      idToken,
      name: fallbackName,
      avatarUrl: fallbackAvatar,
    } = req.body || {};

    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({
        message: "Firebase idToken is required",
      });
    }

    initFirebaseAdmin();

    const decoded = await getAuth().verifyIdToken(idToken);

    const email = String(decoded.email || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return res.status(400).json({
        message: "Firebase account must include an email address",
      });
    }

    const signInProvider = decoded.firebase?.sign_in_provider || "firebase";

    const resolvedName = String(
      decoded.name || fallbackName || email.split("@")[0] || "User",
    )
      .trim()
      .slice(0, 80);

    const resolvedAvatar = String(
      decoded.picture || fallbackAvatar || "",
    ).trim();

    const firebaseUid = decoded.uid;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: resolvedName,
        email,
        firebaseUid,
        avatarUrl: resolvedAvatar,
        provider: signInProvider === "google.com" ? "google" : "firebase",
      });
    } else {
      if (!user.firebaseUid && firebaseUid) {
        user.firebaseUid = firebaseUid;
      }

      // Update Google profile photo when available
      if (resolvedAvatar) {
        user.avatarUrl = resolvedAvatar;
      }

      // Update default name with Google name
      if (
        resolvedName &&
        (!user.name || user.name === user.email.split("@")[0])
      ) {
        user.name = resolvedName;
      }

      if (user.provider === "local" && signInProvider === "google.com") {
        user.provider = "google";
      }

      await user.save();
    }

    console.log("Google authentication:", {
      email,
      provider: signInProvider,
      avatarReceived: Boolean(resolvedAvatar),
      avatarSaved: Boolean(user.avatarUrl),
    });

    const token = signToken(user._id);

    return res.status(200).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    if (
      err?.code?.startsWith?.("auth/") ||
      err?.message?.includes?.("Firebase ID token")
    ) {
      return res.status(401).json({
        message: "Invalid or expired Firebase token",
      });
    }

    return next(err);
  }
}

// Get logged-in user
export async function getMe(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const user = await User.findById(req.user._id || req.user.id).select(
      "-passwordHash",
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// Update profile
export async function updateProfile(req, res, next) {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid profile details",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const user = await User.findById(req.user._id || req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (parsed.data.name !== undefined) {
      user.name = parsed.data.name;
    }

    if (parsed.data.avatarUrl !== undefined) {
      const avatar = parsed.data.avatarUrl;

      if (avatar && !/^https?:\/\//i.test(avatar)) {
        return res.status(400).json({
          message: "Avatar URL must start with http:// or https://",
        });
      }

      user.avatarUrl = avatar;
    }

    await user.save();

    return res.status(200).json({
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// Delete account
export async function deleteAccount(req, res, next) {
  try {
    const userId = req.user._id || req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const ownedProjectIds = await Project.find({
      owner: userId,
    }).distinct("_id");

    await Promise.all([
      TestResult.deleteMany({
        project: { $in: ownedProjectIds },
      }),
      TestCase.deleteMany({
        project: { $in: ownedProjectIds },
      }),
      Scan.deleteMany({ owner: userId }),
      Project.deleteMany({ owner: userId }),
    ]);

    if (user.firebaseUid && getApps().length > 0) {
      try {
        await getAuth().deleteUser(user.firebaseUid);
      } catch {
        // Ignore if Firebase account is already deleted
      }
    }

    await User.deleteOne({ _id: userId });

    return res.status(200).json({
      message: "Account and associated data deleted",
    });
  } catch (err) {
    next(err);
  }
}
