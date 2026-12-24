import crypto from "crypto";
import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asynHandle.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import prisma from "../../lib/prisma.js";
import { hashedPassword } from "../../utils/password.js";
import { sendPasswordResetEmail } from "../../utils/email.js";

// ─── Forgot Password ─────────────────────────────────────────────────────────
// POST /api/v1/user/forgot-password
// Body: { email }
//
// Always responds with the same success message to avoid leaking whether
// an email address is registered.
const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    // Block GitHub-only accounts — they have no password to reset
    if (user.provider !== "LOCAL" || !user.password) {
      return res.status(200).json(
        new ApiResponse(200, {}, "If that email is registered you will receive a reset link shortly")
      );
    }

    // Generate a secure random token (hex, 64 chars) and its SHA-256 hash
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: tokenHash,
        resetTokenExpiry: expiresAt,
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail(user.email, resetUrl);
  }

  return res.status(200).json(
    new ApiResponse(200, {}, "If that email is registered you will receive a reset link shortly")
  );
});

// ─── Reset Password ───────────────────────────────────────────────────────────
// POST /api/v1/user/reset-password
// Body: { token, password }
const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;

  if (!token || !password) {
    throw new ApiError(400, "Token and new password are required");
  }

  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  // Hash the incoming raw token to match what is stored
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

  const user = await prisma.user.findFirst({
    where: {
      resetToken: tokenHash,
      resetTokenExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    throw new ApiError(400, "Invalid or expired password reset token");
  }

  const encryptedPassword = await hashedPassword(password);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: encryptedPassword,
      resetToken: null,
      resetTokenExpiry: null,
      // Invalidate any stored access token so existing sessions must re-login
      accessToken: null,
    },
  });

  return res.status(200).json(
    new ApiResponse(200, {}, "Password has been reset successfully. Please log in with your new password.")
  );
});

export { forgotPassword, resetPassword };
