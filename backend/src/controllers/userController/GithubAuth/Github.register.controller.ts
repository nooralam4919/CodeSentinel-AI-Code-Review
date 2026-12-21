
import { Request, Response } from "express";

import { ApiError } from "../../../utils/ApiError.js";
import { asyncHandler } from "../../../utils/asynHandle.js";
import prisma from "../../../lib/prisma.js";

import {
    generateAccessToken,
    generateRefreshToken,
} from "../../../utils/jwt.js";

const GITHUB_CALLBACK_URL = () =>
    process.env.GITHUB_CALLBACK_URL ||
    "http://localhost:4000/auth/github/callback";

const FRONTEND_URL = () =>
    process.env.FRONTEND_URL ||
    "http://localhost:3000";

const isProduction = process.env.NODE_ENV === "production";

// =====================================================
// STEP 1: Start GitHub Login
// =====================================================

const gitLogin = asyncHandler(
    async (req: Request, res: Response) => {
        const clientId = process.env.GITHUB_CLIENT_ID;

        if (!clientId) {
            throw new ApiError(500, "GitHub Client ID is missing");
        }

        const params = new URLSearchParams({
            client_id: clientId,
            redirect_uri: GITHUB_CALLBACK_URL(),
            scope: "repo read:user user:email",
        });

        return res.redirect(
            `https://github.com/login/oauth/authorize?${params.toString()}`
        );
    }
);

// =====================================================
// STEP 2: GitHub Callback
// =====================================================

const githubCallback = asyncHandler(
    async (req: Request, res: Response) => {
        const clientId = process.env.GITHUB_CLIENT_ID;
        const clientSecret = process.env.GITHUB_CLIENT_SECRET;

        const { code, error } = req.query;

        if (error) {
            return res.redirect(
                `${FRONTEND_URL()}/login?error=github_denied`
            );
        }

        if (!code || typeof code !== "string") {
            return res.redirect(
                `${FRONTEND_URL()}/login?error=no_code`
            );
        }

        if (!clientId || !clientSecret) {
            throw new ApiError(
                500,
                "GitHub OAuth credentials are missing"
            );
        }

        // =================================================
        // STEP 3: Exchange authorization code for token
        // =================================================

        const tokenResponse = await fetch(
            "https://github.com/login/oauth/access_token",
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    client_id: clientId,
                    client_secret: clientSecret,
                    code,
                    redirect_uri: GITHUB_CALLBACK_URL(),
                }),
            }
        );

        const tokenData: any = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.access_token) {
            console.error("GitHub token exchange failed:", {
                status: tokenResponse.status,
                error: tokenData.error,
            });

            return res.redirect(
                `${FRONTEND_URL()}/login?error=github_token`
            );
        }

        const githubAccessToken = tokenData.access_token;

        // =================================================
        // STEP 4: Get GitHub user
        // =================================================

        const githubHeaders = {
            Authorization: `Bearer ${githubAccessToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        };

        const githubUserResponse = await fetch(
            "https://api.github.com/user",
            {
                headers: githubHeaders,
            }
        );

        if (!githubUserResponse.ok) {
            console.error(
                "GitHub user request failed:",
                githubUserResponse.status
            );

            return res.redirect(
                `${FRONTEND_URL()}/login?error=github_user`
            );
        }

        const githubUser: any = await githubUserResponse.json();

        console.log("GitHub user authenticated:", githubUser.login);

        // =================================================
        // STEP 5: Get primary verified email
        // =================================================

        const emailResponse = await fetch(
            "https://api.github.com/user/emails",
            {
                headers: githubHeaders,
            }
        );

        if (!emailResponse.ok) {
            console.error(
                "GitHub email request failed:",
                emailResponse.status
            );

            return res.redirect(
                `${FRONTEND_URL()}/login?error=github_email`
            );
        }

        const emails: any[] = await emailResponse.json();

        const primaryEmail = emails.find(
            (email) =>
                email.primary === true &&
                email.verified === true
        );

        if (!primaryEmail) {
            console.error(
                "No primary verified GitHub email found."
            );

            return res.redirect(
                `${FRONTEND_URL()}/login?error=no_email`
            );
        }

        const email = primaryEmail.email;

        // =================================================
        // STEP 6: Find or create user
        // =================================================

        let user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    name: githubUser.name || githubUser.login,
                    email,
                    password: null,
                },
            });
        }

        // =================================================
        // STEP 7: Generate JWT tokens
        // =================================================

        const accessToken = generateAccessToken(
            user.id,
            user.email
        );

        const refreshToken = generateRefreshToken(user.id);

        // =================================================
        // STEP 8: Save user and GitHub account
        // =================================================

        await prisma.$transaction([
            prisma.user.update({
                where: { id: user.id },
                data: { accessToken },
            }),

            prisma.githubAccount.upsert({
                where: { userId: user.id },

                update: {
                    githubId: String(githubUser.id),
                    username: githubUser.login,
                    accessToken: githubAccessToken,
                },

                create: {
                    userId: user.id,
                    githubId: String(githubUser.id),
                    username: githubUser.login,
                    accessToken: githubAccessToken,
                },
            }),
        ]);

        // =================================================
        // STEP 9: Set authentication cookies
        // =================================================

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" as const : "lax" as const,
            path: "/",
        };

        res.cookie("accessToken", accessToken, {
            ...cookieOptions,
            maxAge: 24 * 60 * 60 * 1000,
        });

        res.cookie("refreshToken", refreshToken, {
            ...cookieOptions,
            maxAge: 10 * 24 * 60 * 60 * 1000,
        });

        // =================================================
        // STEP 10: Redirect to frontend
        // =================================================

        return res.redirect(FRONTEND_URL());
    }
);

export {
    gitLogin,
    githubCallback,
};
