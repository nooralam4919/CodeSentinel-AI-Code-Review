
import { apiFetch } from "./api";

export function GithubReository() {
    const getRepValue = async (repoUrl: string) => {
        const data = await apiFetch("/api/v1/github/repository", {
            method: "POST",
            body: {
                cloneUrl: repoUrl,
            },
        });

        console.log("this is commng form the repo response", data);

        return data;
    };

    return {
        getRepValue
    };
}
