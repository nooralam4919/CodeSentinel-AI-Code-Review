
import { useDispatch } from "react-redux";
import { login } from "../store/reducerSlice";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

export function useAuth() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Login
    const loginUser = async (
        email: string,
        password: string
    ) => {
        const data = await apiFetch("/api/v1/user/login", {
            method: "POST",
            body: {
                email,
                password,
            },
        });

        console.log(data);

        dispatch(login(data.data.user));
        navigate("/");

        return data;
    };

    // Register
    const registerUser = async (
        name: string,
        email: string,
        password: string
    ) => {
        const data = await apiFetch("/api/v1/user/register", {
            method: "POST",
            body: {
                name,
                email,
                password,
            },
        });

        console.log("user is trying to register", data);

        dispatch(login(data.data));

        navigate("/");

        return data;
    };

    // Forgot password — sends reset email
    const forgotPassword = async (email: string) => {
        const data = await apiFetch("/api/v1/user/forgot-password", {
            method: "POST",
            body: { email },
        });
        return data;
    };

    // Reset password — consumes the token from the email link
    const resetPassword = async (token: string, password: string) => {
        const data = await apiFetch("/api/v1/user/reset-password", {
            method: "POST",
            body: { token, password },
        });
        return data;
    };

    return {
        loginUser,
        registerUser,
        forgotPassword,
        resetPassword,
    };
}
