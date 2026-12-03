import { useEffect, useMemo, useState } from "react";
import Card from "./Card";

const PAGE_SIZE = 9;

function POSRight({ addcart, Products, Categories, initialSearch = "" }) {
    const productList = Products || [];
    const categoryList = Categories || [];
    const lowStockProducts = productList.filter(
        (product) =>
            product.available !== false &&
            product.available !== 0 &&
            product.available !== "0" &&
            Number(product.qty) <= 5,
    );
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState(initialSearch);
    const [page, setPage] = useState(1);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showLowStockModal, setShowLowStockModal] = useState(false);

    useEffect(() => {
        setSearch(initialSearch);
        setPage(1);
    }, [initialSearch]);

    useEffect(() => {
        setPage(1);
    }, [search, category]);

    useEffect(() => {
        if (!showCategoryModal) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setShowCategoryModal(false);
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [showCategoryModal]);

    useEffect(() => {
        if (!showLowStockModal) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setShowLowStockModal(false);
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [showLowStockModal]);

    const needle = search.trim().toLowerCase();

    const visibleProducts = useMemo(() => {
        return productList.filter((product) => {
            const inCategory =
                category === "All" || product.category?.name === category;
            const inSearch =
                needle === "" ||
                product.name?.toLowerCase().includes(needle) ||
                product.description?.toLowerCase().includes(needle) ||
                product.category?.name?.toLowerCase().includes(needle);

            return inCategory && inSearch;
        });
    }, [productList, category, needle]);

    const totalPages = Math.max(
        1,
        Math.ceil(visibleProducts.length / PAGE_SIZE),
    );
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PAGE_SIZE;
    const paginatedProducts = visibleProducts.slice(start, start + PAGE_SIZE);
    const shownCategories = categoryList.slice(0, 5);
    if (
        category !== "All" &&
        !shownCategories.some((item) => item.name === category)
    ) {
        shownCategories[shownCategories.length - 1] = categoryList.find(
            (item) => item.name === category,
        );
    }

    return (
        <section className="order-2 flex min-h-0 flex-col lg:order-2">
            <div className="relative mb-3">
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
                    placeholder="Search the catalog by name, category or description…"
                    aria-label="Search the catalog"
                    className="field h-11 bg-paper pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear catalog search"
                        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-xs text-muted transition hover:bg-mist hover:text-ink"
                    >
                        ✕
                    </button>
                )}
            </div>

            {lowStockProducts.length > 0 && (
                <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950">
                    <p role="status" aria-live="polite" className="text-sm font-semibold">
                        {lowStockProducts.length} {lowStockProducts.length === 1 ? "item" : "items"} need stock attention
                    </p>
                    <button type="button" className="btn-mini shrink-0" onClick={() => setShowLowStockModal(true)}>
                        View items
                    </button>
                </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pb-4">
                <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                    Filter
                </span>

                <button
                    type="button"
                    onClick={() => setCategory("All")}
                    className={`chip ${category === "All" ? "chip-active" : ""}`}
                >
                    All
                </button>

                {shownCategories.filter(Boolean).map((item) => (
                    <button
                        type="button"
                        key={item.id}
                        onClick={() => setCategory(item.name)}
                        className={`chip ${
                            category === item.name ? "chip-active" : ""
                        }`}
                    >
                        {item.name}
                    </button>
                ))}

                {categoryList.length > 5 && (
                    <button
                        type="button"
                        onClick={() => setShowCategoryModal(true)}
                        className="chip"
                    >
                        More categories
                    </button>
                )}

                <span className="ml-auto text-xs text-muted">
                    {visibleProducts.length} products
                </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                {visibleProducts.length === 0 ? (
                    <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-paper p-10 text-center">
                        <p className="mt-3 text-sm font-semibold">
                            {search
                                ? `No matches for “${search}”`
                                : "Nothing in this category"}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                            {search
                                ? "Clear the search or try another product name."
                                : "Try another filter or add a new product."}
                        </p>
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                className="btn-mini mt-4"
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-4">
                        {paginatedProducts.map((product) => (
                            <Card
                                key={product.id}
                                name={product.name}
                                id={product.id}
                                image={product.image}
                                price={product.price}
                                category={product.category}
                                qty={product.qty}
                                available={product.available}
                                addcart={addcart}
                            />
                        ))}
                    </div>
                )}
            </div>

            {visibleProducts.length > 0 && (
                <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-muted">
                        Showing {start + 1}–
                        {Math.min(start + PAGE_SIZE, visibleProducts.length)} of{" "}
                        {visibleProducts.length}
                    </p>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() =>
                                setPage((value) => Math.max(1, value - 1))
                            }
                            disabled={currentPage === 1}
                            className="btn-mini disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Previous product page"
                        >
                            ← Prev
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => index + 1)
                            .filter(
                                (pageNumber) =>
                                    pageNumber === 1 ||
                                    pageNumber === totalPages ||
                                    Math.abs(pageNumber - currentPage) <= 1,
                            )
                            .map((pageNumber, index, pages) => {
                                const previous = pages[index - 1];
                                const gap = previous && pageNumber - previous > 1;

                                return (
                                    <span
                                        key={pageNumber}
                                        className="flex items-center gap-1.5"
                                    >
                                        {gap && (
                                            <span className="px-1 text-xs text-muted">
                                                …
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setPage(pageNumber)}
                                            aria-label={`Go to product page ${pageNumber}`}
                                            aria-current={
                                                pageNumber === currentPage
                                                    ? "page"
                                                    : undefined
                                            }
                                            className={`flex h-8 min-w-8 items-center justify-center rounded-full px-2 text-xs font-semibold transition ${
                                                pageNumber === currentPage
                                                    ? "bg-ink text-white"
                                                    : "border border-line bg-paper text-muted hover:border-ink hover:text-ink"
                                            }`}
                                        >
                                            {pageNumber}
                                        </button>
                                    </span>
                                );
                            })}

                        <button
                            type="button"
                            onClick={() =>
                                setPage((value) =>
                                    Math.min(totalPages, value + 1),
                                )
                            }
                            disabled={currentPage === totalPages}
                            className="btn-mini disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Next product page"
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}

            {showCategoryModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setShowCategoryModal(false);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-picker-title"
                        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-5 shadow-2xl"
                    >
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <h2 id="category-picker-title" className="text-xl font-semibold">
                                Choose a category
                            </h2>
                            <button
                                type="button"
                                onClick={() => setShowCategoryModal(false)}
                                className="btn-mini"
                                aria-label="Close category picker"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setCategory("All");
                                    setShowCategoryModal(false);
                                }}
                                className={`chip justify-center ${category === "All" ? "chip-active" : ""}`}
                            >
                                All categories
                            </button>
                            {categoryList.map((item) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    onClick={() => {
                                        setCategory(item.name);
                                        setShowCategoryModal(false);
                                    }}
                                    className={`chip justify-center ${category === item.name ? "chip-active" : ""}`}
                                >
                                    {item.name}
                                </button>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {showLowStockModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setShowLowStockModal(false);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="low-stock-title"
                        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-5 shadow-2xl"
                    >
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <div>
                                <h2 id="low-stock-title" className="text-xl font-semibold">Stock attention</h2>
                                <p className="mt-1 text-sm text-muted">Items with 5 or fewer servings left.</p>
                            </div>
                            <button type="button" onClick={() => setShowLowStockModal(false)} className="btn-mini" aria-label="Close stock list">✕</button>
                        </div>
                        <ul className="divide-y divide-line">
                            {lowStockProducts.map((product) => (
                                <li key={product.id} className="flex items-center justify-between gap-4 py-3">
                                    <span className="min-w-0 truncate text-sm font-medium">{product.name}</span>
                                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${Number(product.qty) === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-900"}`}>
                                        {Number(product.qty) === 0 ? "Sold out" : `${product.qty} left`}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            )}
        </section>
    );
}

export default POSRight;

