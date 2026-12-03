import ProductTable from "../Components/ProductTable";
import ProductModal from "../Components/ProductModal";
import { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import Layout from "./Layouts/Layout";
import Flash from "../Components/Flash";

const Product = () => {
    const products = usePage().props.Products || [];
    const categories = usePage().props.categories || [];
    const filters = usePage().props.filters || {};

    const [URL, setURL] = useState();
    const [Add, setAdd] = useState(true);
    const [product, setProduct] = useState({});
    const [search, setSearch] = useState(filters.search || "");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [stockFilter, setStockFilter] = useState("all");
    const deletURL = "/delete/product";
    const filteredProducts = products.filter((product) => {
        const available = !(product.available === false || product.available === 0 || product.available === "0");
        const qty = Number(product.qty);
        const matchesCategory = categoryFilter === "all" || String(product.category_id) === categoryFilter;
        const matchesStock = stockFilter === "all"
            || (stockFilter === "available" && available && qty > 0)
            || (stockFilter === "low" && available && qty > 0 && qty <= 5)
            || (stockFilter === "sold-out" && (!available || qty <= 0));
        return matchesCategory && matchesStock;
    });

    useEffect(() => {
        setSearch(filters.search || "");
    }, [filters.search]);

    const add = () => {
        setProduct({});
        setAdd(true);
        setURL("/insert/product");
        document.getElementById("ProductModal").checked = true;
    };

    const openEditor = (data) => {
        setProduct(data);
        setAdd(false);
        setURL("/update/product");
        document.getElementById("ProductModal").checked = true;
    };

    const update = (data) => {
        router.reload({
            only: ["Products"],
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const latest = (page.props.Products || []).find(
                    (product) => Number(product.id) === Number(data.id),
                );
                openEditor(latest || data);
            },
            onError: () => openEditor(data),
        });
    };

    const submitSearch = (event) => {
        event.preventDefault();
        const term = search.trim();

        router.get(
            "/product",
            term ? { search: term } : {},
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    const clearSearch = () => {
        setSearch("");
        router.get(
            "/product",
            {},
            { preserveScroll: true, preserveState: true, replace: true },
        );
    };

    return (
        <Layout
            title="Products"
            subtitle="Manage the little things you sell. Prices, stock and photos live here."
        >
            <Flash flash={usePage().props.flash} />
            <div>
                <form
                    onSubmit={submitSearch}
                    role="search"
                    className="mb-5 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]"
                >
                    <div className="relative flex-1">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-3.5-3.5" />
                        </svg>
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name, category or description…"
                            aria-label="Search products"
                            className="field h-11 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={clearSearch}
                                aria-label="Clear product search"
                                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-xs text-muted transition hover:bg-mist hover:text-ink"
                            >
                                ✕
                            </button>
                        )}
                    </div>

                    <select
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.target.value)}
                        aria-label="Filter products by category"
                        className="field h-11 sm:w-44"
                    >
                        <option value="all">All categories</option>
                        {categories.map((category) => <option key={category.id} value={String(category.id)}>{category.name}</option>)}
                    </select>

                    <select
                        value={stockFilter}
                        onChange={(event) => setStockFilter(event.target.value)}
                        aria-label="Filter products by stock status"
                        className="field h-11 sm:w-40"
                    >
                        <option value="all">All stock</option>
                        <option value="available">Available</option>
                        <option value="low">Low stock</option>
                        <option value="sold-out">Sold out</option>
                    </select>

                    <button type="submit" className="btn-solid shrink-0">
                        Search
                    </button>
                </form>

                {filters.search && (
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-4 py-3">
                        <p className="text-sm">
                            Search results for{" "}
                            <span className="font-semibold">
                                “{filters.search}”
                            </span>{" "}
                            <span className="text-muted">
                                · {products.length} found
                            </span>
                        </p>
                        <button
                            type="button"
                            onClick={clearSearch}
                            className="btn-mini"
                        >
                            Clear search
                        </button>
                    </div>
                )}

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted">
                        {filteredProducts.length} of {products.length} products
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/stock" className="btn-outline">Manage stock</Link>
                        <button
                            type="button"
                            onClick={add}
                            className="btn-solid"
                        >
                            + Add product
                        </button>
                    </div>
                </div>

                <ProductTable
                    products={filteredProducts}
                    update={update}
                    deletURL={deletURL}
                    resetKey={`${filters.search || ""}:${categoryFilter}:${stockFilter}`}
                    emptyMessage={products.length ? "No products match the selected filters." : "No products yet. Add your first product."}
                />

                <ProductModal
                    URL={URL}
                    Add={Add}
                    Categories={categories}
                    Product={product}
                />
            </div>
        </Layout>
    );
};

export default Product;
