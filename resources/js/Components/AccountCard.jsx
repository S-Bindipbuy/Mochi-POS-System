import { Link } from "@inertiajs/react";
import { userImageUrl } from "../utils/media";

export default function AccountCard({ user, active }) {
    const initial = user?.name?.charAt(0)?.toUpperCase() || "?";
    const avatar = userImageUrl(user?.image);

    return (
        <aside className="surface h-fit p-6 text-center">
            <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border border-line bg-mist">
                <div className="absolute inset-0 flex items-center justify-center text-2xl font-semibold text-ink/30">
                    {initial}
                </div>
                {avatar && (
                    <img
                        src={avatar}
                        alt={user.name}
                        className="relative h-full w-full object-cover"
                        onError={(event) => event.currentTarget.remove()}
                    />
                )}
            </div>

            <h2 className="mt-4 truncate text-lg font-semibold">
                {user?.name || "Guest"}
            </h2>
            <p className="mt-1 truncate text-xs text-muted">
                {user?.email || "Not signed in"}
            </p>

            <span className="mt-4 inline-flex rounded-full bg-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                {user?.role?.name || "Member"}
            </span>

            <div className="mt-6 space-y-1 border-t border-line pt-4 text-left">
                <Link
                    href="/profile"
                    className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                        active === "profile"
                            ? "bg-ink text-white"
                            : "text-muted hover:bg-mist hover:text-ink"
                    }`}
                >
                    My profile
                    <span>→</span>
                </Link>
                <Link
                    href="/settings"
                    className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                        active === "settings"
                            ? "bg-ink text-white"
                            : "text-muted hover:bg-mist hover:text-ink"
                    }`}
                >
                    Settings
                    <span>→</span>
                </Link>
            </div>
        </aside>
    );
}
