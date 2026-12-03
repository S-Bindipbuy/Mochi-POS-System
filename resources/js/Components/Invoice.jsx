import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Pagination from "./Pagination";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? value || "—"
        : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

function groupInvoices(lines) {
    const grouped = new Map();
    lines.forEach((line) => {
        const key = line.order_reference || `legacy-${line.id}`;
        if (!grouped.has(key)) {
            grouped.set(key, {
                key,
                invoiceId: Number(line.id),
                createdAt: line.created_at,
                customer: line.user?.name || "Deleted user",
                email: line.user?.email || "",
                taxRate: Number(line.tax_rate || 0),
                items: [],
                subtotal: 0,
                tax: 0,
            });
        }
        const order = grouped.get(key);
        order.invoiceId = Math.min(order.invoiceId, Number(line.id));
        order.items.push(line);
        order.subtotal += Number(line.total || 0);
        order.tax += Number(line.tax_amount || 0);
    });
    return [...grouped.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export default function Invoice({ invoice = [] }) {
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const pageSize = 10;
    const orders = useMemo(() => groupInvoices(invoice), [invoice]);
    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return orders;
        return orders.filter((order) => [order.invoiceId, order.customer, order.email, ...order.items.map((item) => item.product?.name)]
                .filter(Boolean).some((value) => String(value).toLowerCase().includes(needle)));
    }, [orders, query]);
    useEffect(() => setPage(1), [query]);
    useEffect(() => {
        if (!selected) return;
        const close = (event) => event.key === "Escape" && setSelected(null);
        window.addEventListener("keydown", close);
        return () => window.removeEventListener("keydown", close);
    }, [selected]);
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search invoice number, customer or item…" aria-label="Search invoices"
                    className="field h-11 flex-1" />
                <p className="text-sm text-muted">{filtered.length} batch invoices</p>
            </div>
            <div className="table-shell">
                <table className="data-table min-w-[760px]">
                    <thead><tr><th>Invoice</th><th>Customer</th><th>Items</th><th>Date</th><th>Total</th><th></th></tr></thead>
                    <tbody>
                        {visible.length === 0 ? (
                            <tr><td colSpan="6" className="py-12 text-center text-sm text-muted">{query ? `No invoices match “${query}”.` : "Completed sales will appear here."}</td></tr>
                        ) : visible.map((order) => (
                            <tr key={order.key}>
                                <td className="font-semibold">Invoice #{order.invoiceId}</td>
                                <td>{order.customer}</td>
                                <td>{order.items.length} {order.items.length === 1 ? "item" : "items"}</td>
                                <td className="whitespace-nowrap text-muted">{formatDate(order.createdAt)}</td>
                                <td className="font-semibold">{money(order.subtotal + order.tax)}</td>
                                <td><button type="button" className="btn-mini" onClick={() => setSelected(order)}>View & print</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <Pagination page={currentPage} pageSize={pageSize} total={filtered.length} onChange={setPage} />
            </div>

            {selected && createPortal(<div className="receipt-overlay fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
                <section role="dialog" aria-modal="true" aria-labelledby="invoice-receipt-title" className="receipt-print max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-line bg-white p-6 text-black shadow-2xl">
                    <div className="no-print mb-4 flex justify-end gap-2">
                        <button type="button" className="btn-outline" onClick={() => setSelected(null)}>Close</button>
                        <button type="button" className="btn-solid" onClick={() => window.print()}>Print invoice</button>
                    </div>
                    <header className="text-center">
                        <h2 id="invoice-receipt-title" className="text-xl font-bold">Mochi POS</h2>
                        <p className="mt-1 text-sm">Invoice #{selected.invoiceId}</p>
                        <p className="mt-1 text-xs">{formatDate(selected.createdAt)}</p>
                        <p className="mt-1 text-sm font-semibold">{selected.customer}</p>
                        {selected.email && <p className="text-xs">{selected.email}</p>}
                    </header>
                    <div className="my-5 border-y border-dashed border-black/30 py-4">
                        {selected.items.map((item) => <div key={item.id} className="receipt-line mb-3 flex justify-between gap-3 text-sm last:mb-0">
                            <div><p className="font-semibold">{item.product?.name || "Deleted item"}</p><p className="text-xs">{item.qty} × {money(item.price)}</p></div>
                            <p>{money(item.total)}</p>
                        </div>)}
                    </div>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(selected.subtotal)}</dd></div>
                        <div className="flex justify-between"><dt>Tax ({selected.taxRate.toFixed(2)}%)</dt><dd>{money(selected.tax)}</dd></div>
                        <div className="flex justify-between border-t border-black/30 pt-3 text-base font-bold"><dt>Total</dt><dd>{money(selected.subtotal + selected.tax)}</dd></div>
                    </dl>
                    <p className="mt-6 text-center text-xs">Thank you for your order.</p>
                </section>
            </div>, document.body)}
        </>
    );
}
