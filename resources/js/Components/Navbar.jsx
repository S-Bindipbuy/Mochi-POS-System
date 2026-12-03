import { Link, router, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { initialOf, userImageUrl } from "../utils/media";

function Navbar({ onMenu }) {
    const { auth } = usePage().props;
    const user = auth?.user || {};
    const [profileOpen, setProfileOpen] = useState(false);
    const [now, setNow] = useState(() => new Date());
    const profile = useRef(null);
    const initial = initialOf(user.name);
    const role = user.role?.name || "Member";
    const avatar = userImageUrl(user.image);

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 1_000);
        return () => window.clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClick = (event) => {
            if (profile.current && !profile.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        document.addEventListener("touchstart", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
            document.removeEventListener("touchstart", handleClick);
        };
    }, []);

    useEffect(() => {
        const closeMenus = () => {
            setProfileOpen(false);
        };

        const offNavigate = router.on("navigate", closeMenus);
        const handleKey = (event) => {
            if (event.key === "Escape") {
                closeMenus();
            }
        };

        document.addEventListener("keydown", handleKey);

        return () => {
            offNavigate();
            document.removeEventListener("keydown", handleKey);
        };
    }, []);

    return (
        <header className="sticky top-0 z-30 border-b border-line bg-mist/90 backdrop-blur">
            <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6 lg:px-10">
                <button
                    type="button"
                    onClick={() => {
                        setProfileOpen(false);
                        onMenu();
                    }}
                    className="btn-mini md:hidden"
                    aria-label="Open navigation"
                >
                    Menu
                </button>

                <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums text-muted sm:text-xs">
                    {now.toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                        second: "2-digit",
                    })}
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <div ref={profile} className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setProfileOpen((open) => !open);
                            }}
                            className="flex h-10 items-center gap-2 rounded-full border border-line bg-paper py-1 pl-1 pr-2.5 transition hover:border-ink sm:pr-3"
                            aria-expanded={profileOpen}
                            aria-haspopup="menu"
                            aria-label="Open profile menu"
                        >
                            {avatar ? (
                                <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-ink text-xs font-semibold text-white">
                                    {initial}
                                    <img
                                        src={avatar}
                                        alt={user.name || "Profile"}
                                        className="absolute inset-0 h-full w-full object-cover"
                                        onError={(event) =>
                                            event.currentTarget.remove()
                                        }
                                    />
                                </span>
                            ) : (
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                                    {initial}
                                </span>
                            )}
                            <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">
                                {user.name || "Guest"}
                            </span>
                            <span className="text-[10px] text-muted">▾</span>
                        </button>

                        {profileOpen && (
                            <div
                                role="menu"
                                className="fixed inset-x-3 top-[4.25rem] z-50 rounded-3xl border border-line bg-paper p-2 shadow-xl shadow-black/10 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72"
                            >
                                <div className="flex items-center gap-3 rounded-2xl bg-soft p-3">
                                    {avatar ? (
                                        <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-ink text-sm font-semibold text-white">
                                            {initial}
                                            <img
                                                src={avatar}
                                                alt={user.name || "Profile"}
                                                className="absolute inset-0 h-full w-full object-cover"
                                                onError={(event) =>
                                                    event.currentTarget.remove()
                                                }
                                            />
                                        </span>
                                    ) : (
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                                            {initial}
                                        </span>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">
                                            {user.name || "Guest"}
                                        </p>
                                        <p className="truncate text-xs text-muted">
                                            {user.email || "Not signed in"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-2 flex items-center justify-between px-3">
                                    <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                                        {role}
                                    </span>
                                    <span className="text-[10px] text-muted">
                                        Signed in
                                    </span>
                                </div>

                                <div className="my-2 h-px bg-line" />

                                <Link
                                    href="/profile"
                                    role="menuitem"
                                    onClick={() => setProfileOpen(false)}
                                    className="block rounded-2xl px-3 py-2.5 text-sm font-medium transition hover:bg-mist"
                                >
                                    My profile
                                </Link>
                                <Link
                                    href="/settings"
                                    role="menuitem"
                                    onClick={() => setProfileOpen(false)}
                                    className="block rounded-2xl px-3 py-2.5 text-sm font-medium transition hover:bg-mist"
                                >
                                    Settings
                                </Link>
                                <Link
                                    href="/user/logout"
                                    method="post"
                                    as="button"
                                    role="menuitem"
                                    className="mt-1 block rounded-2xl bg-ink px-3 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-neutral-800"
                                >
                                    Logout
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </header>
    );
}

export default Navbar;
