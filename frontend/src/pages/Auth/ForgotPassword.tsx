import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ShieldLogo } from "../../components/layout/Header";
import { apiFetch } from "../../services/api";

interface FormData {
    email: string;
}

export default function ForgotPassword() {
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>();

    const onSubmit = async (data: FormData) => {
        setError("");
        try {
            await apiFetch("/api/v1/user/forgot-password", {
                method: "POST",
                body: { email: data.email },
            });
            setSubmitted(true);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        }
    };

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

                {submitted ? (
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
                            Check your inbox
                        </h1>
                        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", lineHeight: 1.65, marginBottom: "2rem" }}>
                            If that email is registered, we sent a password reset link. The link expires in 1 hour.
                        </p>
                        <Link to="/login" className="cs-btn-secondary w-full justify-center" style={{ textDecoration: "none", display: "flex" }}>
                            Back to sign in
                        </Link>
                    </div>
                ) : (
                    /* ── Form state ── */
                    <div>
                        <div style={{ marginBottom: "1.75rem" }}>
                            <h1 style={{ color: "var(--text-primary)", fontSize: "1.375rem", fontWeight: 600, letterSpacing: "-0.02em", marginBottom: "0.375rem" }}>
                                Forgot your password?
                            </h1>
                            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
                                Enter your account email and we'll send a reset link.
                            </p>
                        </div>

                        {error && <div className="cs-alert-error mb-5">{error}</div>}

                        <form onSubmit={handleSubmit(onSubmit)} noValidate>
                            <div className="mb-5">
                                <label
                                    htmlFor="fp-email"
                                    style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--text-secondary)", marginBottom: "0.375rem" }}
                                >
                                    Email address
                                </label>
                                <input
                                    id="fp-email"
                                    type="email"
                                    placeholder="you@company.com"
                                    autoComplete="email"
                                    className="cs-input"
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
                                    })}
                                />
                                {errors.email && (
                                    <p style={{ color: "var(--danger)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.email.message}</p>
                                )}
                            </div>

                            <button type="submit" disabled={isSubmitting} className="cs-btn-primary w-full justify-center">
                                {isSubmitting ? "Sending…" : "Send reset link"}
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
