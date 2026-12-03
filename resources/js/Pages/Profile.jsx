import { useForm, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import AccountCard from "../Components/AccountCard";
import Flash from "../Components/Flash";
import Layout from "./Layouts/Layout";
import { userImageUrl } from "../utils/media";

export default function Profile() {
    const { auth, flash } = usePage().props;
    const user = auth?.user || {};
    const [preview, setPreview] = useState(null);

    const { data, setData, post, processing, errors, progress, reset } = useForm({
        name: user.name || "",
        email: user.email || "",
        image: null,
    });

    useEffect(() => {
        setData("name", user.name || "");
        setData("email", user.email || "");
    }, [user.name, user.email]);

    useEffect(() => {
        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const chooseImage = (event) => {
        const file = event.target.files[0] || null;
        setData("image", file);

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setPreview(file ? URL.createObjectURL(file) : null);
    };

    const submit = (event) => {
        event.preventDefault();

        post("/profile", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset("image");
                setPreview(null);
            },
        });
    };

    const avatar = preview || userImageUrl(user.image);

    return (
        <Layout
            title="My profile"
            subtitle="Update the name, email and photo shown around your shop."
        >
            <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
                <AccountCard user={user} active="profile" />

                <section className="surface p-5 sm:p-6">
                    <div className="mb-6">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                            Account details
                        </p>
                        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                            Profile information
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted">
                            This is how you appear in the admin area and on
                            invoices.
                        </p>
                    </div>

                    <Flash flash={flash} />

                    <form onSubmit={submit} className="space-y-5">
                        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-4 sm:flex-row sm:items-center">
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-line bg-paper">
                                <div className="absolute inset-0 flex items-center justify-center text-xl font-semibold text-ink/30">
                                    {user.name?.charAt(0)?.toUpperCase() || "?"}
                                </div>
                                {avatar && (
                                    <img
                                        src={avatar}
                                        alt={user.name || "Profile"}
                                        className="relative h-full w-full object-cover"
                                        onError={(event) =>
                                            event.currentTarget.remove()
                                        }
                                    />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <label
                                    htmlFor="profile-image"
                                    className="label"
                                >
                                    Profile photo
                                </label>
                                <input
                                    id="profile-image"
                                    type="file"
                                    name="image"
                                    accept="image/*"
                                    onChange={chooseImage}
                                    className="field file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                />
                                <p className="mt-2 text-xs text-muted">
                                    PNG, JPG or WEBP. Maximum 2 MB.
                                </p>
                                {errors.image && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.image}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="profile-name" className="label">
                                    Name
                                </label>
                                <input
                                    id="profile-name"
                                    type="text"
                                    name="name"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData("name", event.target.value)
                                    }
                                    className="field"
                                    placeholder="Full name"
                                />
                                {errors.name && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="profile-email" className="label">
                                    Email
                                </label>
                                <input
                                    id="profile-email"
                                    type="email"
                                    name="email"
                                    value={data.email}
                                    onChange={(event) =>
                                        setData("email", event.target.value)
                                    }
                                    className="field"
                                    placeholder="name@shop.com"
                                />
                                {errors.email && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        {progress && (
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-mist">
                                <div
                                    className="h-full rounded-full bg-ink transition-all"
                                    style={{ width: `${progress.percentage}%` }}
                                />
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                            <p className="text-xs text-muted">
                                Your password is managed on the settings page.
                            </p>
                            <button
                                type="submit"
                                className="btn-solid"
                                disabled={processing}
                            >
                                {processing ? "Saving…" : "Save profile"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </Layout>
    );
}
