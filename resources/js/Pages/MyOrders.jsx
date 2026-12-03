import { useEffect, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { createPortal } from "react-dom";
import Layout from "./Layouts/Layout";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

function groupOrders(lines) {
    const grouped = new Map();

    lines.forEach((line) => {
        const key = line.order_reference
            ? `${line.user_id}:${line.order_reference}`
            : `${line.user_id}:older-order-${line.id}`;
        if (!grouped.has(key)) {
            grouped.set(key, {
                key,
                invoiceId: Number(line.id),
                createdAt: line.created_at,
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

    return [...grouped.values()];
}

export default function MyOrders() {
    const lines = usePage().props.orders || [];
    const [selectedOrder, setSelectedOrder] = useState(null);
    const orders = groupOrders(lines);

    useEffect(() => {
        if (!selectedOrder) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setSelectedOrder(null);
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [selectedOrder]);

    return (
        <Layout
            title="My orders"
            subtitle="Review your completed orders and print a receipt whenever you need one."
        >
            <div className="mb-5 flex justify-end">
                <Link href="/pos" className="btn-solid">
                    Start another order
                </Link>
            </div>
            {orders.length === 0 ? (
                <section className="surface p-8 text-center">
                    <h2 className="text-lg font-semibold">No orders yet</h2>
                    <p className="mt-2 text-sm text-muted">
                        Completed orders will appear here.
                    </p>
                </section>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <article
                            key={order.key}
                            className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-lg font-semibold">
                                        Invoice #{order.invoiceId}
                                    </h2>
                                    <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">
                                        Paid
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-muted">
                                    {formatDate(order.createdAt)}
                                </p>
                                <p className="mt-2 truncate text-sm">
                                    {order.items
                                        .map((item) => item.product?.name || "Item")
                                        .join(", ")}
                                </p>
                            </div>
                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                <p className="text-lg font-semibold">
                                    {money(order.subtotal + order.tax)}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSelectedOrder(order)}
                                    className="btn-solid"
                                >
                                    View receipt
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {selectedOrder && createPortal(
                <div
                    className="receipt-overlay fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedOrder(null);
                        }
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="receipt-title"
                        className="receipt-print max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-line bg-white p-6 text-black shadow-2xl"
                    >
                        <div className="no-print mb-4 flex justify-end gap-2">
                            <button
                                type="button"
                                className="btn-outline"
                                onClick={() => setSelectedOrder(null)}
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                className="btn-solid"
                                onClick={() => window.print()}
                            >
                                Print receipt
                            </button>
                        </div>
                        <div className="text-center">
                            <h2 id="receipt-title" className="text-xl font-bold">
                                Mochi POS
                            </h2>
                            <p className="mt-1 text-sm">Payment receipt</p>
                            <p className="mt-1 text-xs">
                                Invoice #{selectedOrder.invoiceId}
                            </p>
                            <p className="mt-1 text-xs">
                                {formatDate(selectedOrder.createdAt)}
                            </p>
                        </div>

                        <div className="my-5 border-y border-dashed border-black/30 py-4">
                            {selectedOrder.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="receipt-line mb-3 flex justify-between gap-3 text-sm last:mb-0"
                                >
                                    <div>
                                        <p className="font-semibold">
                                            {item.product?.name || "Item"}
                                        </p>
                                        <p className="text-xs">
                                            {item.qty} × {money(item.price)}
                                        </p>
                                    </div>
                                    <p>{money(item.total)}</p>
                                </div>
                            ))}
                        </div>

                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <dt>Subtotal</dt>
                                <dd>{money(selectedOrder.subtotal)}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt>Tax ({selectedOrder.taxRate.toFixed(2)}%)</dt>
                                <dd>{money(selectedOrder.tax)}</dd>
                            </div>
                            <div className="flex justify-between border-t border-black/30 pt-3 text-base font-bold">
                                <dt>Total paid</dt>
                                <dd>
                                    {money(
                                        selectedOrder.subtotal + selectedOrder.tax,
                                    )}
                                </dd>
                            </div>
                        </dl>
                        <p className="mt-6 text-center text-xs">
                            Thank you for your order.
                        </p>
                    </section>
                </div>,
                document.body,
            )}
        </Layout>
    );
}
