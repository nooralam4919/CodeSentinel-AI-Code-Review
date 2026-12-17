
import { Request, Response } from "express";
import { asyncHandler } from "../utils/asynHandle.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { getPullRequestsForProject } from "../services/PullRequestService.js";

export const getPullRequests = asyncHandler(async (req: Request, res: Response) => {
    const projectId = req.params.projectId;

    const userId = req.userId as string;

    if (typeof projectId !== "string" || !projectId) {
        throw new ApiError(400, "Invalid projectId");
    }

    if (!userId) {
        throw new ApiError(401, "User is not authenticated");
    }

    console.log("Fetching PRs for project:", projectId);

    const pullRequests = await getPullRequestsForProject(projectId, userId);

    return res.status(200).json(
        new ApiResponse(200, pullRequests, "Pull requests fetched successfully")
    );
});
