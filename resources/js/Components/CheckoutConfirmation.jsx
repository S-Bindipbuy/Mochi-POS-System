import { useEffect } from "react";
import { createPortal } from "react-dom";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

export default function CheckoutConfirmation({
    open,
    items,
    subtotal,
    taxPercent,
    onBack,
    onConfirm,
    onDone,
    receipt,
    processing,
}) {
    useEffect(() => {
        if (!open) return;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") (receipt ? onDone : onBack)();
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [open, onBack, onDone, receipt]);

    if (!open) return null;

    const tax =
        receipt?.tax ??
        Math.round((subtotal * (Number(taxPercent) / 100) + Number.EPSILON) * 100) /
            100;

    if (receipt) {
        return createPortal(
            <div className="receipt-overlay fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
                <section
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="checkout-receipt-title"
                    className="receipt-print max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-line bg-white p-6 text-black shadow-2xl"
                >
                    <div className="no-print mb-4 flex justify-end gap-2">
                        <button type="button" className="btn-outline" onClick={onDone}>
                            Done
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
                        <h2 id="checkout-receipt-title" className="text-xl font-bold">
                            Mochi POS
                        </h2>
                        <p className="mt-1 text-sm">Payment receipt</p>
                        <p className="mt-1 text-xs">
                            Invoice #{receipt.invoiceId ?? "—"}
                        </p>
                        <p className="mt-1 text-xs">
                            {new Date(receipt.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div className="my-5 space-y-3 border-y border-dashed border-black/30 py-4">
                        {receipt.items.map((item) => (
                            <div key={item.id} className="receipt-line flex justify-between gap-3 text-sm">
                                <div>
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-xs">
                                        {item.order} × {money(item.price)}
                                    </p>
                                </div>
                                <p>{money(item.price * item.order)}</p>
                            </div>
                        ))}
                    </div>

                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <dt>Subtotal</dt>
                            <dd>{money(receipt.subtotal)}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt>Tax ({Number(receipt.taxPercent).toFixed(2)}%)</dt>
                            <dd>{money(receipt.tax)}</dd>
                        </div>
                        <div className="flex justify-between border-t border-black/30 pt-3 text-base font-bold">
                            <dt>Total paid</dt>
                            <dd>{money(receipt.subtotal + receipt.tax)}</dd>
                        </div>
                    </dl>
                    <p className="mt-6 text-center text-xs">Thank you for your order.</p>
                </section>
            </div>,
            document.body,
        );
    }

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onBack();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="checkout-confirm-title"
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-paper p-5 shadow-2xl sm:p-6"
            >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                    Review order
                </p>
                <h2 id="checkout-confirm-title" className="mt-1 text-2xl font-semibold">
                    Confirm payment
                </h2>

                <div className="mt-5 space-y-3">
                    {items.map((item) => (
                        <div key={item.id} className="flex justify-between gap-4 text-sm">
                            <span>
                                {item.name} <span className="text-muted">× {item.order}</span>
                            </span>
                            <span className="font-semibold">
                                {money(item.price * item.order)}
                            </span>
                        </div>
                    ))}
                </div>

                <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                    <div className="flex justify-between">
                        <dt className="text-muted">Subtotal</dt>
                        <dd>{money(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted">Tax ({Number(taxPercent).toFixed(2)}%)</dt>
                        <dd>{money(tax)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                        <dt>Total due</dt>
                        <dd>{money(subtotal + tax)}</dd>
                    </div>
                </dl>

                <div className="mt-6 flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={onBack}
                        className="btn-outline"
                        disabled={processing}
                    >
                        Back to edit
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="btn-solid"
                        disabled={processing}
                    >
                        {processing ? "Processing…" : "Confirm payment"}
                    </button>
                </div>
            </section>
        </div>
    );
}
