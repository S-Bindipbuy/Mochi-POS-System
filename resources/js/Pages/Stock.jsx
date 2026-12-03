import { router, usePage } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import Flash from "../Components/Flash";
import Pagination from "../Components/Pagination";
import Layout from "./Layouts/Layout";
import { productImageUrl } from "../utils/media";

const toDrafts = (products) => Object.fromEntries(products.map((product) => [
    product.id,
    {
        qty: String(product.qty),
        lock_version: product.lock_version,
        available: product.available === false || product.available === 0 || product.available === "0"
            ? false
            : true,
    },
]));

export default function Stock() {
    const { products = [], flash } = usePage().props;
    const [drafts, setDrafts] = useState(() => toDrafts(products));
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [stockFilter, setStockFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [saving, setSaving] = useState(false);
    const pageSize = 10;

    useEffect(() => setDrafts(toDrafts(products)), [products]);
    useEffect(() => setPage(1), [search, categoryFilter, stockFilter]);

    const categories = useMemo(() => {
        const unique = new Map();
        products.forEach((product) => {
            if (product.category_id && product.category?.name) {
                unique.set(String(product.category_id), product.category.name);
            }
        });
        return [...unique.entries()];
    }, [products]);

    const filtered = useMemo(() => {
        const needle = search.trim().toLowerCase();
        return products.filter((product) => {
            const matchesSearch = !needle || [product.name, product.category?.name]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(needle));
            const matchesCategory = categoryFilter === "all" || String(product.category_id) === categoryFilter;
            const available = !(product.available === false || product.available === 0 || product.available === "0");
            const qty = Number(product.qty);
            const matchesStock = stockFilter === "all"
                || (stockFilter === "available" && available && qty > 0)
                || (stockFilter === "low" && available && qty > 0 && qty <= 5)
                || (stockFilter === "sold-out" && (!available || qty <= 0));
            return matchesSearch && matchesCategory && matchesStock;
        });
    }, [products, search, categoryFilter, stockFilter]);

    const changes = useMemo(() => products.flatMap((product) => {
        const draft = drafts[product.id];
        if (!draft) return [];

        const change = { id: product.id, lock_version: product.lock_version };
        if (String(draft.qty) !== String(product.qty)) {
            change.qty = draft.qty;
            change.expected_qty = Number(product.qty);
        }
        const currentAvailability = !(product.available === false || product.available === 0 || product.available === "0");
        if (draft.available !== currentAvailability) {
            change.available = draft.available;
            change.expected_available = currentAvailability;
        }
        return Object.hasOwn(change, "qty") || Object.hasOwn(change, "available")
            ? [change]
            : [];
    }), [products, drafts]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const setDraft = (id, field, value) => {
        setDrafts((current) => ({
            ...current,
            [id]: { ...current[id], [field]: value },
        }));
    };

    const saveChanges = () => {
        if (changes.length === 0) return;
        router.post("/stock/update", { products: changes }, {
            preserveScroll: true,
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
        });
    };

    return (
        <Layout
            title="Stock management"
            subtitle="Update quantities and availability without changing product details."
        >
            <Flash flash={flash} />
            <section className="surface overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-line p-4 sm:p-5">
                    <div>
                        <h2 className="text-lg font-semibold">Stock levels</h2>
                        <p className="mt-1 text-sm text-muted">{filtered.length} of {products.length} products · save several changes together.</p>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Find a product…"
                            aria-label="Search stock"
                            className="field h-10 sm:w-56"
                        />
                        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter stock by category" className="field h-10 sm:w-44">
                            <option value="all">All categories</option>
                            {categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                        </select>
                        <select value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} aria-label="Filter stock status" className="field h-10 sm:w-36">
                            <option value="all">All stock</option>
                            <option value="available">Available</option>
                            <option value="low">Low stock</option>
                            <option value="sold-out">Sold out</option>
                        </select>
                        <button type="button" className="btn-solid" onClick={saveChanges} disabled={changes.length === 0 || saving}>
                            {saving ? "Saving…" : `Save changes${changes.length ? ` (${changes.length})` : ""}`}
                        </button>
                    </div>
                </div>

                <div className="table-shell rounded-none border-0">
                    <table className="data-table min-w-[680px]">
                        <thead>
                            <tr><th>Product</th><th>Category</th><th>Quantity</th><th>Availability</th></tr>
                        </thead>
                        <tbody>
                            {visible.length === 0 ? (
                                <tr><td colSpan="4" className="py-12 text-center text-sm text-muted">{products.length ? "No products match the selected filters." : "No products yet."}</td></tr>
                            ) : visible.map((product) => {
                                const draft = drafts[product.id] || { qty: String(product.qty), available: true };
                                return (
                                    <tr key={product.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-mist">
                                                    {productImageUrl(product.image) && <img src={productImageUrl(product.image)} alt={product.name} className="h-full w-full object-cover" onError={(event) => event.currentTarget.remove()} />}
                                                </div>
                                                <span className="font-semibold">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="text-muted">{product.category?.name || "None"}</td>
                                        <td>
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={draft.qty}
                                                onChange={(event) => setDraft(product.id, "qty", event.target.value)}
                                                aria-label={`${product.name} quantity`}
                                                className="field h-10 w-28 px-3 py-2"
                                            />
                                        </td>
                                        <td>
                                            <select
                                                value={draft.available ? "available" : "sold-out"}
                                                onChange={(event) => setDraft(product.id, "available", event.target.value === "available")}
                                                aria-label={`${product.name} availability`}
                                                className="field h-10 w-36 px-3 py-2"
                                            >
                                                <option value="available">Available</option>
                                                <option value="sold-out">Sold out</option>
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <Pagination page={currentPage} pageSize={pageSize} total={filtered.length} onChange={setPage} />
                </div>
            </section>
        </Layout>
    );
}
