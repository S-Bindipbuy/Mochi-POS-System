import { useForm } from "@inertiajs/react";
import { useEffect } from "react";

const ProductModal = ({ Modal, Product, URL, Add, Categories = [] }) => {
    const { data, setData, post, reset } = useForm({
        name: Product?.name || "",
        id: Product?.id || "",
        lock_version: Product?.lock_version ?? 0,
        price: Product?.price || "",
        image: "",
        description: Product?.description || "",
        category_id: Product?.category_id || Categories[0]?.id || "",
        qty: Product?.qty ?? 1,
    });

    useEffect(() => {
        setData({
            id: Product?.id || "",
            lock_version: Product?.lock_version ?? 0,
            name: Product?.name || "",
            price: Product?.price || "",
            image: "",
            description: Product?.description || "",
            category_id: Product?.category_id || Categories[0]?.id || "",
            qty: Product?.qty ?? 1,
        });
    }, [Product]);

    useEffect(() => {
        const handleKey = (event) => {
            if (event.key === "Escape") {
                document.getElementById("ProductModal").checked = false;
            }
        };

        document.addEventListener("keydown", handleKey);
        return () => document.removeEventListener("keydown", handleKey);
    }, []);

    const input = (event) => {
        const name = event.target.name;

        if (name === "image") {
            setData("image", event.target.files[0]);
        } else {
            setData(name, event.target.value);
        }
    };

    const submit = (event) => {
        event.preventDefault();
        post(URL, {
            onSuccess: (page) => {
                const error = page.props.flash?.error || "";
                if (error) {
                    if (error.toLowerCase().includes("changed while you were editing")) {
                        reset();
                        document.getElementById("ProductModal").checked = false;
                    }
                    return;
                }
                reset();
                document.getElementById("ProductModal").checked = false;
            },
        });
    };

    return (
        <>
            <input type="checkbox" id="ProductModal" className="peer sr-only" />

            <div className="fixed inset-0 z-50 hidden items-center justify-center bg-ink/40 p-4 backdrop-blur-sm peer-checked:flex">
                <label
                    htmlFor="ProductModal"
                    className="absolute inset-0"
                    aria-label="Close product dialog"
                />

                <div className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-paper p-6 shadow-2xl">
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Catalog
                            </p>
                            <h3 className="mt-1 text-xl font-semibold">
                                {Modal || (Add ? "New product" : "Edit product")}
                            </h3>
                        </div>
                        <label
                            htmlFor="ProductModal"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-sm transition hover:border-ink hover:bg-mist"
                            aria-label="Close"
                        >
                            ✕
                        </label>
                    </div>

                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        {!Add && (
                            <input
                                value={data.id}
                                type="hidden"
                                name="id"
                                onChange={input}
                            />
                        )}

                        <div className={Add ? "sm:col-span-2" : ""}>
                            <label htmlFor="product-name" className="label">
                                Name
                            </label>
                            <input
                                id="product-name"
                                value={data.name}
                                type="text"
                                name="name"
                                className="field"
                                placeholder="e.g. Strawberry milk"
                                onChange={input}
                            />
                        </div>

                        <div>
                            <label htmlFor="product-category" className="label">
                                Category
                            </label>
                            <select
                                id="product-category"
                                name="category_id"
                                value={data.category_id}
                                className="field"
                                onChange={input}
                            >
                                {Categories.length === 0 && (
                                    <option value="">No categories</option>
                                )}
                                {Categories.map((category) => (
                                    <option
                                        value={category.id}
                                        key={category.id}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="product-qty" className="label">
                                Available servings
                            </label>
                            <input
                                id="product-qty"
                                value={data.qty}
                                type="number"
                                min="0"
                                name="qty"
                                className="field"
                                onChange={input}
                            />
                            <p className="mt-1 text-xs text-muted">
                                Set to 0 to mark this item as sold out.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="product-price" className="label">
                                Price
                            </label>
                            <input
                                id="product-price"
                                value={data.price}
                                type="number"
                                min="0"
                                step="0.01"
                                name="price"
                                className="field"
                                placeholder="0.00"
                                onChange={input}
                            />
                        </div>

                        <div>
                            <label htmlFor="product-image" className="label">
                                Image{Add ? " *" : ""}
                            </label>
                            <input
                                id="product-image"
                                type="file"
                                name="image"
                                accept="image/*"
                                className="field file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                onChange={input}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="product-description"
                                className="label"
                            >
                                Description
                            </label>
                            <textarea
                                id="product-description"
                                name="description"
                                rows="3"
                                className="field resize-none"
                                placeholder="A short, sweet description"
                                onChange={input}
                                value={data.description}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                            <label htmlFor="ProductModal" className="btn-outline">
                                Cancel
                            </label>
                            <button type="submit" className="btn-solid">
                                {Add ? "Add product" : "Save changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default ProductModal;
