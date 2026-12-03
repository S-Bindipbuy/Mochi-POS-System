import { Link, usePage } from "@inertiajs/react";
import { useEffect } from "react";

const adminLinks = [
    { label: "Dashboard", href: "/dashboard", mark: "01" },
    { label: "Products", href: "/product", mark: "02" },
    { label: "Stock", href: "/stock", mark: "03" },
    { label: "Categories", href: "/category", mark: "04" },
    { label: "Team", href: "/user", mark: "05" },
    { label: "Invoices", href: "/invoice", mark: "06" },
    { label: "Audit log", href: "/audit", mark: "07" },
];

const userLinks = [
    { label: "Point of sale", href: "/pos", mark: "01" },
    { label: "My orders", href: "/my-orders", mark: "02" },
];

export default function Sidebar({ open, onClose }) {
    const { url, props } = usePage();
    const path = url.split("?")[0];
    const user = props.auth?.user || {};
    const isAdmin = user.role?.name === "Admin";
    const links = isAdmin ? adminLinks : userLinks;

    useEffect(() => {
        if (!open) {
            return;
        }

        const handleKey = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, [open, onClose]);

    return (
        <>
            <button
                type="button"
                aria-label="Close navigation"
                onClick={onClose}
                className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity md:hidden ${
                    open ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
            />

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto border-r border-white/10 bg-ink px-4 py-5 text-white transition-transform duration-300 md:w-64 md:translate-x-0 ${
                    open ? "translate-x-0" : "-translate-x-full"
                }`}
                aria-label="Main navigation"
            >
                <Link
                    href={isAdmin ? "/dashboard" : "/pos"}
                    onClick={onClose}
                    aria-label="Go to home"
                    className="flex items-center gap-3 rounded-2xl px-2 py-1 pr-12 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                    <img
                        src="/kitty.png"
                        alt="Shop mascot"
                        className="h-11 w-11 rounded-2xl bg-white object-cover p-1"
                    />
                    <div>
                        <p className="text-sm font-semibold leading-none">
                            Mochi POS
                        </p>
                    </div>
                </Link>

                <button
                    type="button"
                    onClick={onClose}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-sm text-white/70 transition hover:border-white/40 hover:text-white md:hidden"
                    aria-label="Close navigation"
                >
                    ✕
                </button>

                <div className="my-7 h-px bg-white/10" />

                <nav className="space-y-1.5">
                    {links.map((link) => {
                        const active =
                            path === link.href ||
                            (link.href !== "/" && path.startsWith(`${link.href}/`));

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={onClose}
                                className={`group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition ${
                                    active
                                        ? "bg-white text-ink"
                                        : "text-white/65 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <span
                                    className={`text-[10px] font-semibold tracking-widest ${
                                        active
                                            ? "text-ink/40"
                                            : "text-white/30"
                                    }`}
                                >
                                    {link.mark}
                                </span>
                                <span>{link.label}</span>
                                <span
                                    className={`ml-auto text-base transition group-hover:translate-x-0.5 ${
                                        active
                                            ? "text-ink"
                                            : "text-white/25"
                                    }`}
                                >
                                    →
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto space-y-1.5 pt-6">
                    <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
                        Account
                    </p>

                    {[
                        { label: "My profile", href: "/profile" },
                        { label: "Settings", href: "/settings" },
                    ].map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={onClose}
                            className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                                path === link.href
                                    ? "bg-white text-ink"
                                    : "text-white/65 hover:bg-white/10 hover:text-white"
                            }`}
                        >
                            {link.label}
                            <span className="text-base">→</span>
                        </Link>
                    ))}

                </div>
            </aside>
        </>
    );
}
