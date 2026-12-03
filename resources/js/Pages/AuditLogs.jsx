import { usePage } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import Pagination from "../Components/Pagination";
import Layout from "./Layouts/Layout";

const when = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

const detailValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    if (Array.isArray(value)) {
        return value
            .map((product) =>
                product && typeof product === "object" && Array.isArray(product.changes)
                    ? `${product.name}: ${product.changes.join(", ")}`
                    : String(product),
            )
            .join("\n");
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
};

const detailLabel = (key) =>
    key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const actionLabel = (entry) =>
    entry.path === "stock/update" ? "Updated stock levels" : entry.action;

const targetLabel = (entry) => {
    if (entry.path === "stock/update") {
        const count = (entry.changes?.products || []).filter(
            (item) => item && (item.qty !== undefined || item.available !== undefined || item.changes?.length),
        ).length;
        return count ? `${count} ${count === 1 ? "product" : "products"}` : "—";
    }
    return entry.target_label || entry.target_type || "—";
};

const getDetails = (entry, themeNames) => {
    if (entry.path === "stock/update") {
        const products = (entry.changes?.products || [])
            .filter((item) => item && (item.qty !== undefined || item.available !== undefined || item.changes?.length))
            .map((item) => {
                const changes = item.changes || [
                    ...(item.qty !== undefined
                        ? [item.expected_qty !== undefined
                            ? `Quantity ${item.expected_qty} → ${item.qty}`
                            : `Quantity set to ${item.qty}`]
                        : []),
                    ...(item.available !== undefined
                        ? [`Availability ${item.expected_available ? "Available" : "Sold out"} → ${item.available ? "Available" : "Sold out"}`]
                        : []),
                ];
                return {
                    name: item.name || item.product || "Product",
                    changes,
                };
            });

        return products.length ? [["products", products]] : [];
    }

    return Object.entries(entry.changes || {})
        .filter(([key, value]) => {
            if (
                key === "id" ||
                (key.endsWith("_id") && key !== "themes_id") ||
                key === "password_changed"
            ) {
                return false;
            }

            return !(
                key === "name" &&
                String(value) === String(entry.target_label)
            );
        })
        .map(([key, value]) => [
            key === "themes_id" ? "theme" : key,
            key === "themes_id"
                ? themeNames.get(String(value)) || "Selected theme"
                : value,
        ]);
};

export default function AuditLogs() {
    const { logs: auditLogs = [], theme = [] } = usePage().props;
    const logs = auditLogs;
    const themeNames = new Map(
        theme.map((item) => [String(item.id), item.name]),
    );
    const [query, setQuery] = useState("");
    const [passwordOnly, setPasswordOnly] = useState(false);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [page, setPage] = useState(1);
    const pageSize = 10;

    useEffect(() => {
        if (!selectedEntry) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setSelectedEntry(null);
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [selectedEntry]);

    useEffect(() => setPage(1), [query, passwordOnly]);

    const filteredLogs = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return logs.filter((entry) => {
            const passwordChanged = Boolean(entry.changes?.password_changed);

            if (passwordOnly && !passwordChanged) {
                return false;
            }

            if (!needle) {
                return true;
            }

            return [
                actionLabel(entry),
                entry.user_name,
                entry.user_email,
                entry.role,
                entry.target_type,
                entry.target_label,
                entry.path,
                entry.ip_address,
            ]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(needle));
        });
    }, [logs, passwordOnly, query]);

    const passwordChanges = logs.filter(
        (entry) => entry.changes?.password_changed,
    ).length;
    const pageCount = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const paginatedLogs = filteredLogs.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    return (
        <Layout
            title="Audit log"
            subtitle="Every change is recorded with who made it, what changed and when."
        >
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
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
                        placeholder="Search by person, action, target or IP…"
                        aria-label="Search audit log"
                        className="field h-11 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear audit search"
                            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-xs text-muted transition hover:bg-mist hover:text-ink"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setPasswordOnly((value) => !value)}
                    aria-pressed={passwordOnly}
                    className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        passwordOnly
                            ? "border-ink bg-ink text-white"
                            : "border-line bg-paper text-muted hover:border-ink hover:text-ink"
                    }`}
                >
                    Password changes ({passwordChanges})
                </button>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <p>
                    {filteredLogs.length} of {logs.length} recorded actions
                </p>
                {(query || passwordOnly) && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setPasswordOnly(false);
                        }}
                        className="font-semibold text-ink underline-offset-4 hover:underline"
                    >
                        Clear filters
                    </button>
                )}
            </div>

            <div className="table-shell">
                <table className="data-table min-w-[980px]">
                    <thead>
                        <tr>
                            <th>When</th>
                            <th>Who</th>
                            <th>Action</th>
                            <th>Target</th>
                            <th>IP</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="6"
                                    className="py-12 text-center text-sm text-muted"
                                >
                                    {query || passwordOnly
                                        ? "No audit entries match your filters."
                                        : "No actions have been logged yet."}
                                </td>
                            </tr>
                        ) : (
                            paginatedLogs.map((entry) => {
                                const passwordChanged = Boolean(
                                    entry.changes?.password_changed,
                                );
                                return (
                                    <tr key={entry.id}>
                                        <td className="whitespace-nowrap text-muted">
                                            {when(entry.created_at)}
                                        </td>
                                        <td>
                                            <p className="font-semibold">
                                                {entry.user_name || "Guest"}
                                            </p>
                                            <p className="text-xs text-muted">
                                                {entry.user_email ||
                                                    entry.role ||
                                                    "Not signed in"}
                                            </p>
                                        </td>
                                        <td>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-semibold">
                                                    {actionLabel(entry)}
                                                </span>
                                                {passwordChanged && (
                                                    <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                                                        Password changed
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 font-mono text-[10px] text-muted">
                                                {entry.method} /{entry.path}
                                            </p>
                                        </td>
                                        <td>
                                            {targetLabel(entry)}
                                        </td>
                                        <td className="font-mono text-xs text-muted">
                                            {entry.ip_address || "—"}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedEntry(entry)}
                                                className="btn-mini"
                                            >
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
                <Pagination
                    page={currentPage}
                    pageSize={pageSize}
                    total={filteredLogs.length}
                    onChange={setPage}
                />
            </div>

            {selectedEntry && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedEntry(null);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="audit-detail-title"
                        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-6 shadow-2xl"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                    {when(selectedEntry.created_at)}
                                </p>
                                <h2
                                    id="audit-detail-title"
                                    className="mt-2 text-xl font-semibold"
                                >
                                    {actionLabel(selectedEntry)}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedEntry(null)}
                                className="btn-mini"
                                aria-label="Close audit details"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-5 rounded-2xl bg-soft p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Who
                            </p>
                            <p className="mt-1 font-semibold">
                                {selectedEntry.user_name || "Guest"}
                            </p>
                            <p className="text-sm text-muted">
                                {selectedEntry.user_email ||
                                    selectedEntry.role ||
                                    "Not signed in"}
                            </p>
                        </div>

                        {targetLabel(selectedEntry) !== "—" && (
                            <p className="mt-4 text-sm">
                                <span className="text-muted">Target: </span>
                                <span className="font-semibold">
                                    {targetLabel(selectedEntry)}
                                </span>
                            </p>
                        )}

                        {selectedEntry.changes?.password_changed && (
                            <p className="mt-4 rounded-xl border border-line px-3 py-2 text-sm font-semibold">
                                Password changed
                            </p>
                        )}

                        <div className="mt-5">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Details
                            </p>
                            {getDetails(selectedEntry, themeNames).length ? (
                                <dl className="mt-2 space-y-2 rounded-2xl bg-soft p-4">
                                    {getDetails(selectedEntry, themeNames).map(
                                        ([key, value]) => (
                                            <div
                                                key={key}
                                                className="flex justify-between gap-4 text-sm"
                                            >
                                                <dt className="text-muted">
                                                    {detailLabel(key)}
                                                </dt>
                                                <dd className="break-all whitespace-pre-line text-right font-medium">
                                                    {detailValue(value)}
                                                </dd>
                                            </div>
                                        ),
                                    )}
                                </dl>
                            ) : (
                                <p className="mt-2 rounded-2xl bg-soft p-4 text-sm text-muted">
                                    No additional details for this action.
                                </p>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </Layout>
    );
}
