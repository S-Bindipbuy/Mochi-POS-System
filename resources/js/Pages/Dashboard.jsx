import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import Layout from "./Layouts/Layout";

const money = (value) =>
    `$${Number(value || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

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

function Stat({ label, value, note, href, mark }) {
    const content = (
        <div className="surface h-full p-5 transition hover:-translate-y-0.5 hover:border-ink">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                        {label}
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight">
                        {value}
                    </p>
                    {note && <p className="mt-2 text-xs text-muted">{note}</p>}
                </div>
                <span className="font-mono text-[10px] text-ink/25">{mark}</span>
            </div>
        </div>
    );

    return href ? <Link href={href}>{content}</Link> : content;
}

export default function Dashboard() {
    const [showLowStockModal, setShowLowStockModal] = useState(false);
    const {
        stats = {},
        recentInvoices = [],
        topProducts = [],
        recentActivity = [],
        lowStockProducts = [],
    } = usePage().props;
    const [liveLowStockProducts, setLiveLowStockProducts] = useState(lowStockProducts);

    useEffect(() => {
        setLiveLowStockProducts(lowStockProducts);
    }, [lowStockProducts]);

    useEffect(() => {
        const source = new EventSource("/stock/events");
        const updateLowStock = (event) => {
            try {
                const products = JSON.parse(event.data);
                setLiveLowStockProducts(products.filter(
                    (product) => product.available && Number(product.qty) <= 5,
                ));
            } catch {
                // The server will retry the event stream if it is interrupted.
            }
        };

        source.addEventListener("stock", updateLowStock);
        return () => {
            source.removeEventListener("stock", updateLowStock);
            source.close();
        };
    }, []);

    useEffect(() => {
        if (!showLowStockModal) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setShowLowStockModal(false);
        };
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [showLowStockModal]);

    return (
        <Layout
            title="Dashboard"
            subtitle="A live look at sales, stock and the latest activity in your shop."
        >
            {liveLowStockProducts.length > 0 && (
                <section
                    role="status"
                    aria-live="polite"
                    className="mb-5 rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-950"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-800">
                                Stock notification
                            </p>
                            <h2 className="mt-1 text-base font-semibold">
                                {liveLowStockProducts.length} {liveLowStockProducts.length === 1 ? "product is" : "products are"} running low
                            </h2>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <button type="button" onClick={() => setShowLowStockModal(true)} className="btn-mini">
                                View items
                            </button>
                            <Link href="/stock" className="btn-mini">
                                Manage stock
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {showLowStockModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setShowLowStockModal(false);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="dashboard-low-stock-title"
                        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-5 shadow-2xl"
                    >
                        <div className="mb-4 flex items-center justify-between gap-4">
                            <div>
                                <h2 id="dashboard-low-stock-title" className="text-xl font-semibold">Stock notification</h2>
                                <p className="mt-1 text-sm text-muted">Products with 5 or fewer servings left.</p>
                            </div>
                            <button type="button" onClick={() => setShowLowStockModal(false)} className="btn-mini" aria-label="Close stock notification">✕</button>
                        </div>
                        <ul className="divide-y divide-line">
                            {liveLowStockProducts.map((product) => (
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

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Stat
                    label="Revenue"
                    value={money(stats.revenue)}
                    note="All completed sales"
                    href="/invoice"
                    mark="01"
                />
                <Stat
                    label="Items sold"
                    value={Number(stats.items_sold || 0).toLocaleString()}
                    note="Across every invoice line"
                    href="/invoice"
                    mark="02"
                />
                <Stat
                    label="Products"
                    value={Number(stats.products || 0).toLocaleString()}
                    note={`${Number(stats.categories || 0)} categories`}
                    href="/product"
                    mark="03"
                />
                <Stat
                    label="Low stock"
                    value={Number(stats.low_stock || 0).toLocaleString()}
                    note="Products with 5 or fewer left"
                    href="/product"
                    mark="04"
                />
                <Stat
                    label="Team"
                    value={Number(stats.team || 0).toLocaleString()}
                    note="Admins and cashiers"
                    href="/user"
                    mark="05"
                />
                <Stat
                    label="Audit trail"
                    value={Number(recentActivity.length || 0)}
                    note="Recent logged actions"
                    href="/audit"
                    mark="06"
                />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                <section className="surface overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Sales
                            </p>
                            <h2 className="mt-1 text-xl font-semibold">
                                Recent invoices
                            </h2>
                        </div>
                        <Link href="/invoice" className="btn-mini">
                            View all
                        </Link>
                    </div>

                    <div className="table-shell rounded-none border-0">
                        <table className="data-table min-w-[720px]">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Product</th>
                                    <th>Total</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentInvoices.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="py-12 text-center text-sm text-muted"
                                        >
                                            No sales yet. Completed checkouts
                                            will appear here.
                                        </td>
                                    </tr>
                                ) : (
                                    recentInvoices.map((invoice) => (
                                        <tr key={invoice.id}>
                                            <td className="font-semibold">
                                                {invoice.user?.name ||
                                                    "Deleted user"}
                                            </td>
                                            <td>
                                                {invoice.product?.name ||
                                                    "Deleted product"}
                                            </td>
                                            <td className="font-semibold">
                                                {money(invoice.total)}
                                            </td>
                                            <td className="whitespace-nowrap text-muted">
                                                {when(invoice.created_at)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="surface p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                                Best sellers
                            </p>
                            <h2 className="mt-1 text-xl font-semibold">
                                Top products
                            </h2>
                        </div>
                        <span className="rounded-full bg-mist px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                            By qty
                        </span>
                    </div>

                    <div className="mt-5 space-y-2">
                        {topProducts.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-line bg-soft px-4 py-8 text-center text-sm text-muted">
                                No product sales yet.
                            </p>
                        ) : (
                            topProducts.map((item, index) => (
                                <div
                                    key={item.product_id}
                                    className="flex items-center gap-3 rounded-2xl border border-line bg-soft px-4 py-3"
                                >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
                                        {index + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">
                                            {item.product?.name ||
                                                "Deleted product"}
                                        </p>
                                        <p className="text-xs text-muted">
                                            {Number(item.sold || 0)} sold
                                        </p>
                                    </div>
                                    <span className="text-sm font-semibold">
                                        {money(item.revenue)}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            <section className="surface mt-6 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                            Security
                        </p>
                        <h2 className="mt-1 text-xl font-semibold">
                            Latest activity
                        </h2>
                    </div>
                    <Link href="/audit" className="btn-mini">
                        Open audit log
                    </Link>
                </div>

                <div className="divide-y divide-line">
                    {recentActivity.length === 0 ? (
                        <p className="px-5 py-10 text-center text-sm text-muted">
                            Actions will be logged here as your team works.
                        </p>
                    ) : (
                        recentActivity.map((entry) => (
                            <div
                                key={entry.id}
                                className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold">
                                        {entry.action}
                                    </p>
                                    <p className="truncate text-xs text-muted">
                                        {entry.user_name || "Guest"}
                                        {entry.target_label
                                            ? ` · ${entry.target_label}`
                                            : ""}
                                    </p>
                                </div>
                                <span className="shrink-0 text-xs text-muted">
                                    {when(entry.created_at)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </Layout>
    );
}
