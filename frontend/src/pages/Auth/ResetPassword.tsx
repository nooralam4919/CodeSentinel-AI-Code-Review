import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ShieldLogo } from "../../components/layout/Header";
import { apiFetch } from "../../services/api";

interface FormData {
    password: string;
    confirmPassword: string;
}

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") ?? "";
    const navigate = useNavigate();

    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>();
    const passwordValue = watch("password", "");

    const onSubmit = async (data: FormData) => {
        setError("");
        if (!token) {
            setError("No reset token found. Please use the link from your email.");
            return;
        }
        try {
            await apiFetch("/api/v1/user/reset-password", {
                method: "POST",
                body: { token, password: data.password },
            });
            setSuccess(true);
            setTimeout(() => navigate("/login"), 3000);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        }
    };

    // No token in URL at all
    if (!token) {
        return (
            <main
                className="cs-page"
                style={{ background: "var(--bg-base)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "3.5rem 1.5rem" }}
            >
                <div className="mx-auto w-full max-w-[400px]" style={{ textAlign: "center" }}>
                    <p style={{ color: "var(--danger)", fontSize: "0.9375rem", marginBottom: "1.5rem" }}>
                        Invalid reset link. Please request a new one.
                    </p>
                    <Link to="/forgot-password" className="cs-btn-primary" style={{ textDecoration: "none", display: "inline-flex" }}>
                        Request new link
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main
            className="cs-page"
            style={{ background: "var(--bg-base)", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "3.5rem 1.5rem" }}
        >
            <div className="mx-auto w-full max-w-[400px]">
                {/* Logo */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "2rem" }}>
                    <span style={{ background: "var(--blue)", display: "flex", height: "2.25rem", width: "2.25rem", alignItems: "center", justifyContent: "center", borderRadius: "0.5rem", color: "white" }}>
                        <ShieldLogo size={16} />
                    </span>
                    <span style={{ fontSize: "1.0625rem", fontWeight: 600, letterSpacing: "-0.01em", color: "var(--text-primary)" }}>
                        CodeSentinel
                    </span>
                </div>

                {success ? (
                    /* ── Success state ── */
                    <div>
                        <div
                            style={{
                                width: "3rem", height: "3rem", borderRadius: "9999px",
                                background: "rgba(79,178,134,0.12)", border: "1px solid rgba(79,178,134,0.25)",
                                display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.25rem",
                            }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                        <h1 style={{ color: "var(--text-primary)", fontSize: "1.375rem", fontWeight: 600, letterSpacing: "-0.02em", marginBottom: "0.5rem" }}>
                            Password updated!
                        </h1>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", lineHeight: 1.65, marginBottom: "2rem" }}>
                            Your password has been reset. Redirecting you to sign in…
                        </p>
                        <Link to="/login" className="cs-btn-primary w-full justify-center" style={{ textDecoration: "none", display: "flex" }}>
                            Sign in now
                        </Link>
                    </div>
                ) : (
                    /* ── Form state ── */
                    <div>
                        <div style={{ marginBottom: "1.75rem" }}>
                            <h1 style={{ color: "var(--text-primary)", fontSize: "1.375rem", fontWeight: 600, letterSpacing: "-0.02em", marginBottom: "0.375rem" }}>
                                Set a new password
                            </h1>
                            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                                Choose a strong password of at least 8 characters.
                            </p>
                        </div>

                        {error && <div className="cs-alert-error mb-5">{error}</div>}

                        <form onSubmit={handleSubmit(onSubmit)} noValidate>
                            {/* New password */}
                            <div className="mb-4">
                                <label
                                    htmlFor="rp-password"
                                    style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--text-secondary)", marginBottom: "0.375rem" }}
                                >
                                    New password
                                </label>
                                <div
                                    style={{ display: "flex", alignItems: "center", background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: "0.5rem", overflow: "hidden" }}
                                    className="focus-within:ring-2"
                                >
                                    <input
                                        id="rp-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="At least 8 characters"
                                        autoComplete="new-password"
                                        style={{ flex: 1, background: "transparent", border: "none", padding: "0.625rem 0.875rem", fontSize: "0.875rem", color: "var(--text-primary)", outline: "none" }}
                                        {...register("password", {
                                            required: "Password is required",
                                            minLength: { value: 8, message: "Password must be at least 8 characters" },
                                        })}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{ padding: "0 0.875rem", fontSize: "0.6875rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer" }}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.password.message}</p>
                                )}
                            </div>

                            {/* Confirm password */}
                            <div className="mb-6">
                                <label
                                    htmlFor="rp-confirm"
                                    style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--text-secondary)", marginBottom: "0.375rem" }}
                                >
                                    Confirm new password
                                </label>
                                <input
                                    id="rp-confirm"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Re-enter your password"
                                    autoComplete="new-password"
                                    className="cs-input"
                                    {...register("confirmPassword", {
                                        required: "Please confirm your password",
                                        validate: (value) => value === passwordValue || "Passwords do not match",
                                    })}
                                />
                                {errors.confirmPassword && (
                                    <p style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.confirmPassword.message}</p>
                                )}
                            </div>

                            <button type="submit" disabled={isSubmitting} className="cs-btn-primary w-full justify-center">
                                {isSubmitting ? "Updating…" : "Update password"}
                            </button>
                        </form>

                        <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
                            <Link to="/login" style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                                ← Back to sign in
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
