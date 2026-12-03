import { useForm, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import AccountCard from "../Components/AccountCard";
import Flash from "../Components/Flash";
import Layout from "./Layouts/Layout";

export default function Settings() {
    const { auth, flash, theme, taxPercent = 0 } = usePage().props;
    const [flashKey, setFlashKey] = useState(0);
    const user = auth?.user || {};
    const isAdmin = user.role?.name === "Admin";
    const themes = Array.isArray(theme)
        ? [...new Map(theme.map((item) => [item.name.toLowerCase(), item])).values()]
        : [];

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
        themes_id: user.themes_id || themes[0]?.id || 1,
        tax_percent: taxPercent,
    });

    const selectedTheme = themes.find(
        (item) => String(item.id) === String(data.themes_id),
    );

    useEffect(() => {
        if (selectedTheme?.name) {
            document.documentElement.dataset.theme =
                selectedTheme.name.toLowerCase();
        }
    }, [selectedTheme?.name]);

    const submit = (event) => {
        event.preventDefault();

        post("/settings", {
            preserveScroll: true,
            onSuccess: () => {
                setFlashKey((key) => key + 1);
                reset("current_password", "password", "password_confirmation");
            },
        });
    };

    return (
        <Layout
            title="Settings"
            subtitle="Manage your password and choose how your account should feel."
        >
            <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
                <AccountCard user={user} active="settings" />

                <form onSubmit={submit} className="space-y-6">
                    <Flash key={flashKey} flash={flash} />

                    <section className="surface p-5 sm:p-6">
                        <div className="mb-6">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Security
                            </p>
                            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                                Change password
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-muted">
                                Leave the password fields blank to save only
                                your theme. Add a new password only when you
                                want to change it.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label
                                    htmlFor="current-password"
                                    className="label"
                                >
                                    Current password{" "}
                                    <span className="normal-case tracking-normal text-muted/70">
                                        (only for password changes)
                                    </span>
                                </label>
                                <input
                                    id="current-password"
                                    type="password"
                                    name="current_password"
                                    value={data.current_password}
                                    onChange={(event) =>
                                        setData(
                                            "current_password",
                                            event.target.value,
                                        )
                                    }
                                    className="field"
                                    placeholder="Enter your current password"
                                    autoComplete="current-password"
                                />
                                {errors.current_password && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.current_password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="new-password"
                                    className="label"
                                >
                                    New password{" "}
                                    <span className="normal-case tracking-normal text-muted/70">
                                        (optional)
                                    </span>
                                </label>
                                <input
                                    id="new-password"
                                    type="password"
                                    name="password"
                                    value={data.password}
                                    onChange={(event) =>
                                        setData("password", event.target.value)
                                    }
                                    className="field"
                                    placeholder="At least 12 characters"
                                    autoComplete="new-password"
                                />
                                {errors.password && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="confirm-password"
                                    className="label"
                                >
                                    Confirm new password{" "}
                                    <span className="normal-case tracking-normal text-muted/70">
                                        (optional)
                                    </span>
                                </label>
                                <input
                                    id="confirm-password"
                                    type="password"
                                    name="password_confirmation"
                                    value={data.password_confirmation}
                                    onChange={(event) =>
                                        setData(
                                            "password_confirmation",
                                            event.target.value,
                                        )
                                    }
                                    className="field"
                                    placeholder="Repeat new password"
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>
                    </section>

                    <section className="surface p-5 sm:p-6">
                        <div className="mb-6">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Appearance
                            </p>
                            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                                Theme preference
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-muted">
                                Pick the shop theme saved to your account.
                            </p>
                        </div>

                        {themes.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-line bg-soft px-4 py-6 text-center text-sm text-muted">
                                No themes are available yet.
                            </p>
                        ) : (
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {themes.map((item) => {
                                    const selected =
                                        String(data.themes_id) ===
                                        String(item.id);

                                    return (
                                        <label
                                            key={item.id}
                                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                                                selected
                                                    ? "border-ink bg-ink text-white"
                                                    : "border-line bg-paper hover:border-ink hover:bg-mist"
                                            }`}
                                        >
                                            <span className="flex items-center gap-2">
                                                <span
                                                    className={`h-2.5 w-2.5 rounded-full ${
                                                        selected
                                                            ? "bg-white"
                                                            : "bg-ink"
                                                    }`}
                                                />
                                                <span className="capitalize">
                                                    {item.name}
                                                </span>
                                            </span>

                                            <span
                                                className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] ${
                                                    selected
                                                        ? "border-white/30 text-white"
                                                        : "border-line text-transparent"
                                                }`}
                                            >
                                                ✓
                                            </span>

                                            <input
                                                type="radio"
                                                name="themes_id"
                                                value={item.id}
                                                checked={selected}
                                                onChange={(event) =>
                                                    setData(
                                                        "themes_id",
                                                        event.target.value,
                                                    )
                                                }
                                                className="sr-only"
                                            />
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        {errors.themes_id && (
                            <p className="mt-2 text-xs font-medium text-red-600">
                                {errors.themes_id}
                            </p>
                        )}
                    </section>

                    {isAdmin && (
                        <section className="surface p-5 sm:p-6">
                            <div className="mb-4">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                    Checkout
                                </p>
                                <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                                    Sales tax
                                </h2>
                                <p className="mt-2 text-sm leading-6 text-muted">
                                    Set the tax percentage applied to each order.
                                </p>
                            </div>
                            <label htmlFor="tax-percent" className="label">
                                Tax percentage
                            </label>
                            <div className="flex max-w-xs items-center gap-2">
                                <input
                                    id="tax-percent"
                                    type="number"
                                    name="tax_percent"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={data.tax_percent}
                                    onChange={(event) =>
                                        setData("tax_percent", event.target.value)
                                    }
                                    className="field"
                                />
                                <span className="font-semibold">%</span>
                            </div>
                            {errors.tax_percent && (
                                <p className="mt-2 text-xs font-medium text-red-600">
                                    {errors.tax_percent}
                                </p>
                            )}
                        </section>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted">
                            Theme saves without touching your password.
                        </p>
                        <button
                            type="submit"
                            className="btn-solid"
                            disabled={processing}
                        >
                            {processing ? "Saving…" : "Save settings"}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
