
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function useGithub() {

    const gitlogin = () => {
        window.location.href = `${BASE_URL}/auth/github`;
    };

    return {
        gitlogin,
    };
}
