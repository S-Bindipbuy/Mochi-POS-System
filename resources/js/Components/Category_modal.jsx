import { useForm } from "@inertiajs/react";
import { useEffect } from "react";

const Category_modal = ({ URL, category }) => {
    const { data, setData, post, reset } = useForm({
        id: category?.id || "",
        name: category?.name || "",
    });

    useEffect(() => {
        setData({
            id: category?.id || "",
            name: category?.name || "",
        });
    }, [category]);

    useEffect(() => {
        const handleKey = (event) => {
            if (event.key === "Escape") {
                document.getElementById("Category_modal").checked = false;
            }
        };

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, []);

    const input = (event) => {
        setData(event.target.name, event.target.value);
    };

    const submit = (event) => {
        event.preventDefault();
        post(URL, {
            data: data,
            onSuccess: () => {
                reset();
                document.getElementById("Category_modal").checked = false;
            },
        });
    };

    const editing = Boolean(category?.id);

    return (
        <>
            <input type="checkbox" id="Category_modal" className="peer sr-only" />

            <div className="fixed inset-0 z-50 hidden items-center justify-center bg-ink/40 p-4 backdrop-blur-sm peer-checked:flex">
                <label
                    htmlFor="Category_modal"
                    className="absolute inset-0"
                    aria-label="Close category dialog"
                />

                <div className="relative w-full max-w-md rounded-3xl border border-line bg-paper p-6 shadow-2xl">
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Catalog
                            </p>
                            <h3 className="mt-1 text-xl font-semibold">
                                {editing ? "Edit category" : "New category"}
                            </h3>
                        </div>
                        <label
                            htmlFor="Category_modal"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sm transition hover:border-ink hover:bg-mist"
                            aria-label="Close"
                        >
                            ✕
                        </label>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        <input
                            value={data.id}
                            type="text"
                            name="id"
                            className="hidden"
                            onChange={input}
                        />

                        <div>
                            <label htmlFor="category-name" className="label">
                                Category name
                            </label>
                            <input
                                id="category-name"
                                value={data.name}
                                type="text"
                                name="name"
                                className="field"
                                placeholder="e.g. Drinks"
                                onChange={input}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <label htmlFor="Category_modal" className="btn-outline">
                                Cancel
                            </label>
                            <button type="submit" className="btn-solid">
                                {editing ? "Save changes" : "Create category"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default Category_modal;
