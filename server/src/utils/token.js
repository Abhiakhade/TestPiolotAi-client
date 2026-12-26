import jwt from "jsonwebtoken";

export function signAuthToken(userId, role) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be configured with at least 16 characters",
    );
  }

  return jwt.sign({ sub: userId.toString(), role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}
