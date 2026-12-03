import { usePage } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import Pagination from "./Pagination";

function Category_tb({ deleteCat, category, updateCat, insertCat }) {
    const Categories = usePage().props.Categories || [];
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const filteredCategories = useMemo(() => {
        const needle = query.trim().toLowerCase();

        if (!needle) {
            return Categories;
        }

        return Categories.filter((item) =>
            String(item.name || "")
                .toLowerCase()
                .includes(needle),
        );
    }, [Categories, query]);

    useEffect(() => setPage(1), [query]);
    const pageCount = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const paginatedCategories = filteredCategories.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    return (
        <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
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
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search categories…"
                        aria-label="Search categories"
                        className="field h-11 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear category search"
                            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-xs text-muted transition hover:bg-mist hover:text-ink"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={insertCat}
                    className="btn-solid shrink-0"
                >
                    + New category
                </button>
            </div>

            <div className="mb-3 flex items-center justify-between text-xs text-muted">
                <p>
                    {filteredCategories.length} of {Categories.length} categories
                </p>
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="font-semibold text-ink underline-offset-4 hover:underline"
                    >
                        Clear search
                    </button>
                )}
            </div>

            <div className="table-shell">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCategories.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="2"
                                    className="py-12 text-center text-sm text-muted"
                                >
                                    {query
                                        ? `No categories match “${query}”.`
                                        : "No categories yet. Create your first one."}
                                </td>
                            </tr>
                        ) : (
                            paginatedCategories.map((data) => (
                                <tr key={data.id}>
                                    <td>
                                        <span className="inline-flex rounded-full bg-mist px-3 py-1 text-sm font-semibold">
                                            {data.name}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                className="btn-mini"
                                                onClick={() => updateCat(data)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-danger"
                                                onClick={(event) =>
                                                    deleteCat(event, {
                                                        id: data.id,
                                                    })
                                                }
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                <Pagination
                    page={currentPage}
                    pageSize={pageSize}
                    total={filteredCategories.length}
                    onChange={setPage}
                />
            </div>
        </>
    );
}

export default Category_tb;
