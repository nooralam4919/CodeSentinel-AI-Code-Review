
import { useState } from "react";
import { apiFetch } from "./api";

export function useRepository() {
    const [repositories, setRepositories] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const getRepositories = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await apiFetch("/api/v1/github/repos", {
                method: "GET",
            });

            setRepositories(data.data || data);

            return data.data || data;
        } catch (error: any) {
            setError(error.message);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    return {
        repositories,
        loading,
        error,
        getRepositories,
    };
}
