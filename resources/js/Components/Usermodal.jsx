import { useForm, usePage } from "@inertiajs/react";
import { useEffect } from "react";

function UserModal({ URL, u = {}, statebutton }) {
    const pageRoles = usePage().props.roles;
    const roles = Array.isArray(pageRoles) ? pageRoles : [];
    const defaultRole = u.role?.id || roles[0]?.id || 1;

    const { data, setData, reset, post, errors } = useForm({
        id: u.id || "",
        name: u.name || "",
        email: u.email || "",
        password: u.password || "",
        themes_id: 1,
        image: null,
        role_id: defaultRole,
    });

    useEffect(() => {
        setData("id", u.id || "");
        setData("name", u.name || "");
        setData("email", u.email || "");
        setData("password", u.password || "");
        setData("themes_id", 1);
        setData("image", null);
        setData("role_id", u.role?.id || roles[0]?.id || 1);
    }, [u]);

    useEffect(() => {
        const handleKey = (event) => {
            if (event.key === "Escape") {
                document.getElementById("UserModal").checked = false;
            }
        };

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, []);

    const submit = (event) => {
        event.preventDefault();
        post(URL, {
            data,
            onSuccess: () => {
                reset();
                document.getElementById("UserModal").checked = false;
            },
        });
    };

    const input = (event) => {
        const name = event.target.name;

        if (name === "image") {
            setData((previousData) => ({
                ...previousData,
                image: event.target.files[0],
            }));
        } else {
            setData((previousData) => ({
                ...previousData,
                [name]: event.target.value,
            }));
        }
    };

    const editing = Boolean(u?.id);

    return (
        <>
            <input type="checkbox" id="UserModal" className="peer sr-only" />

            <div className="fixed inset-0 z-50 hidden items-center justify-center bg-ink/40 p-4 backdrop-blur-sm peer-checked:flex">
                <label
                    htmlFor="UserModal"
                    className="absolute inset-0"
                    aria-label="Close user dialog"
                />

                <div className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-6 shadow-2xl">
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Team
                            </p>
                            <h3 className="mt-1 text-xl font-semibold">
                                {editing ? "Edit member" : "New member"}
                            </h3>
                        </div>
                        <label
                            htmlFor="UserModal"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sm transition hover:border-ink hover:bg-mist"
                            aria-label="Close"
                        >
                            ✕
                        </label>
                    </div>

                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="user-role" className="label">
                                Role
                            </label>
                            <select
                                id="user-role"
                                name="role_id"
                                value={data.role_id}
                                onChange={(event) =>
                                    setData("role_id", event.target.value)
                                }
                                className="field"
                            >
                                {roles.length === 0 && (
                                    <option value="1">No roles</option>
                                )}
                                {roles.map((role) => (
                                    <option value={role.id} key={role.id}>
                                        {role.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="user-image" className="label">
                                Image <span className="font-normal normal-case tracking-normal text-muted">(optional)</span>
                            </label>
                            <input
                                id="user-image"
                                type="file"
                                name="image"
                                className="field file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                onChange={input}
                                accept="image/*"
                            />
                        </div>

                        <div>
                            <label htmlFor="user-name" className="label">
                                Name
                            </label>
                            <input
                                id="user-name"
                                type="text"
                                name="name"
                                value={data.name}
                                className="field"
                                placeholder="Full name"
                                onChange={input}
                            />
                        </div>

                        <div>
                            <label htmlFor="user-email" className="label">
                                Email
                            </label>
                            <input
                                id="user-email"
                                type="email"
                                name="email"
                                value={data.email}
                                className="field"
                                placeholder="name@shop.com"
                                onChange={input}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="user-password" className="label">
                                Password
                            </label>
                            <input
                                id="user-password"
                                type="password"
                                name="password"
                                value={data.password}
                                className="field"
                                placeholder={editing ? "Leave blank to keep current password" : "At least 8 characters"}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? "user-password-error" : undefined}
                                onChange={input}
                            />
                            {errors.password && (
                                <p id="user-password-error" className="mt-2 text-xs font-medium text-red-600" role="alert">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                            <label htmlFor="UserModal" className="btn-outline">
                                Cancel
                            </label>
                            <button type="submit" className="btn-solid">
                                {editing ? "Save changes" : "Add member"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

export default UserModal;
