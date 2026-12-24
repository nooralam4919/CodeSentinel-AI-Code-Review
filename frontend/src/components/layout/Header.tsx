import { useState } from "react";
import { createPortal } from "react-dom";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/reducerSlice";
import SelectRepository from "../../pages/Repository/RepositoryDetails";

export function ShieldLogo({ size = 16 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
                d="M12 2L4 5.5V11c0 5.25 3.5 9.74 8 11 4.5-1.26 8-5.75 8-11V5.5L12 2Z"
                fill="rgba(255,255,255,0.15)"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M9 12l2 2 4-4"
                stroke="rgba(255,255,255,0.95)"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

const NAV = [
    { name: "Home",     slug: "/"         },
    { name: "Features", slug: "/features" },
    { name: "Docs",     slug: "/docs"     },
];

export default function Header() {
    const [menuOpen,      setMenuOpen]      = useState(false);
    const [showRepoModal, setShowRepoModal] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isLoggedIn = useSelector((state: any) => state.auth.status);

    const handleLogout = () => { dispatch(logout()); navigate("/login"); };

    return (
        <header
            style={{
                background: "rgba(5, 6, 10, 0.88)",
                borderBottom: "1px solid rgba(42, 45, 56, 0.7)",
                backdropFilter: "blur(16px) saturate(160%)",
                WebkitBackdropFilter: "blur(16px) saturate(160%)",
                boxShadow: "0 1px 0 rgba(255,255,255,0.03), 0 4px 24px rgba(0,0,0,0.3)",
                position: "sticky",
                top: 0,
                zIndex: 50,
                width: "100%",
            }}
        >
            <nav className="mx-auto flex h-14 max-w-screen-xl items-center justify-between px-5 sm:px-8">

                {/* Logo */}
                <Link to="/" className="flex shrink-0 items-center gap-2.5">
                    <span
                        style={{
                            background: "linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)",
                            boxShadow: "0 0 0 1px rgba(37,99,235,0.5), 0 0 16px rgba(37,99,235,0.25), 0 2px 6px rgba(0,0,0,0.4)",
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg"
                    >
                        <ShieldLogo size={15} />
                    </span>
                    <span
                        style={{ color: "var(--text-primary)", fontSize: "0.9375rem", fontWeight: 700, letterSpacing: "-0.02em" }}
                    >
                        Code<span style={{ color: "#60a5fa" }}>Sentinel</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <ul className="hidden items-center gap-0.5 lg:flex">
                    {NAV.map(({ name, slug }) => (
                        <li key={slug}>
                            <NavLink
                                to={slug}
                                className={({ isActive }) =>
                                    `block rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                                        isActive
                                            ? "text-[#F1F3F5] bg-white/[0.07]"
                                            : "text-[#737C8C] hover:text-[#A7AFBC] hover:bg-white/[0.04]"
                                    }`
                                }
                            >
                                {name}
                            </NavLink>
                        </li>
                    ))}

                    {isLoggedIn && (
                        <li>
                            <button
                                onClick={() => setShowRepoModal(true)}
                                style={{
                                    display: "flex", alignItems: "center", gap: "0.375rem",
                                    background: "var(--blue)", color: "#fff",
                                    padding: "0.375rem 0.875rem", borderRadius: "0.5rem",
                                    border: "none", cursor: "pointer", fontSize: "0.8125rem",
                                    fontWeight: 600, marginLeft: "0.5rem",
                                    transition: "background-color 150ms, box-shadow 150ms",
                                }}
                                onMouseEnter={(e) => {
                                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--blue-hover)";
                                    (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 12px rgba(37,99,235,0.35)";
                                }}
                                onMouseLeave={(e) => {
                                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--blue)";
                                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                                }}
                                title="Scan a repository"
                            >
                                <span style={{ fontSize: "1rem", lineHeight: 1 }}>+</span>
                                Scan Repo
                            </button>
                        </li>
                    )}
                </ul>

                {/* Desktop right actions */}
                <div className="hidden items-center gap-2 lg:flex">
                    {isLoggedIn ? (
                        <>
                            <Link
                                to="/dashboard"
                                className="rounded-md px-3.5 py-1.5 text-sm font-medium transition"
                                style={{ color: "var(--text-secondary)" }}
                                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-primary)")}
                                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-secondary)")}
                            >
                                Dashboard
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="cs-btn-secondary text-sm"
                                style={{ padding: "0.375rem 0.875rem" }}
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="rounded-md px-3.5 py-1.5 text-sm font-medium transition"
                                style={{ color: "var(--text-secondary)" }}
                                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-primary)")}
                                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--text-secondary)")}
                            >
                                Sign In
                            </Link>
                            <Link to="/register" className="cs-btn-primary text-sm" style={{ padding: "0.375rem 0.875rem", textDecoration: "none" }}>
                                Get Started
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    className="flex h-9 w-9 items-center justify-center rounded-lg lg:hidden transition"
                    style={{ color: "var(--text-muted)" }}
                >
                    {menuOpen ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    )}
                </button>
            </nav>

            {/* Mobile menu */}
            {menuOpen && (
                <div
                    style={{ background: "rgba(5,6,10,0.98)", borderTop: "1px solid rgba(42,45,56,0.7)", backdropFilter: "blur(16px)" }}
                    className="px-5 pb-5 pt-3 lg:hidden"
                >
                    <ul className="mb-4 space-y-0.5">
                        {NAV.map(({ name, slug }) => (
                            <li key={slug}>
                                <NavLink
                                    to={slug}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `block rounded-md px-3.5 py-2.5 text-sm font-medium transition ${
                                            isActive
                                                ? "text-[#F1F3F5] bg-white/[0.07]"
                                                : "text-[#737C8C] hover:text-[#A7AFBC] hover:bg-white/[0.04]"
                                        }`
                                    }
                                >
                                    {name}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    {isLoggedIn && (
                        <button
                            onClick={() => { setMenuOpen(false); setShowRepoModal(true); }}
                            className="cs-btn-primary mb-3 w-full justify-center"
                        >
                            + Select Repository
                        </button>
                    )}

                    <div style={{ borderTop: "1px solid var(--border-subtle)" }} className="flex flex-col gap-2 pt-4">
                        {isLoggedIn ? (
                            <>
                                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="cs-btn-secondary w-full justify-center" style={{ textDecoration: "none" }}>
                                    Dashboard
                                </Link>
                                <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="cs-btn-secondary w-full justify-center">
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={() => setMenuOpen(false)} className="cs-btn-secondary w-full justify-center" style={{ textDecoration: "none" }}>
                                    Sign In
                                </Link>
                                <Link to="/register" onClick={() => setMenuOpen(false)} className="cs-btn-primary w-full justify-center" style={{ textDecoration: "none" }}>
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Select Repository modal — rendered in document.body via portal so it isn't clipped by the sticky header */}
            {showRepoModal && createPortal(
                <SelectRepository onClose={() => setShowRepoModal(false)} />,
                document.body
            )}
        </header>
    );
}
