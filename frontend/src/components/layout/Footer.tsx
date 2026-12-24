export default function Footer() {
    return (
        <footer
            style={{
                background: "var(--bg-base)",
                borderTop: "1px solid rgba(42,45,56,0.6)",
                position: "relative",
                overflow: "hidden",
            }}
            className="px-6 py-5"
        >
            {/* Subtle bottom glow */}
            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    inset: 0,
                    background: "radial-gradient(ellipse 60% 100% at 50% 100%, rgba(37,99,235,0.04) 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />
            <div className="relative mx-auto flex max-w-7xl items-center justify-between">
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>© 2026</span>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-disabled)" }}>CodeSentinel</span>
                </div>
                <div className="flex gap-5">
                    {["Privacy", "Terms"].map((t) => (
                        <a
                            key={t}
                            href={`/${t.toLowerCase()}`}
                            style={{
                                color: "var(--text-muted)",
                                fontSize: "0.75rem",
                                transition: "color 150ms",
                            }}
                            onMouseEnter={(e) =>
                                ((e.target as HTMLElement).style.color = "var(--text-secondary)")
                            }
                            onMouseLeave={(e) =>
                                ((e.target as HTMLElement).style.color = "var(--text-muted)")
                            }
                        >
                            {t}
                        </a>
                    ))}
                </div>
            </div>
        </footer>
    );
}
