import AddtoCard from "./AddtoCard";
import Totalprice from "./Totalprice";
import { Link } from "@inertiajs/react";

function POSLeft({ addtocart = [], removecart, modifycart, removeSoldOut, resetOrder, checkout, taxPercent = 0, reservationPending = false }) {
    const total = addtocart.reduce((sum, card) => {
        return sum + card.price * card.order;
    }, 0);
    const itemCount = addtocart.reduce((sum, card) => sum + card.order, 0);
    const hasSoldOut = addtocart.some(
        (card) => card.available === false || Number(card.qty) <= 0,
    );

    return (
        <section className="order-1 flex min-h-0 flex-col overflow-hidden rounded-3xl border border-line bg-paper lg:order-1">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                        Current order
                    </p>
                    <h2 className="mt-1 text-lg font-semibold">
                        Cart{" "}
                        <span className="text-sm font-normal text-muted">
                            ({addtocart.length})
                        </span>
                    </h2>
                    {addtocart.length > 0 && (
                        <p className="mt-1 text-[11px] text-muted">
                            Cart stock held for 10 minutes
                        </p>
                    )}
                </div>
                <div className="flex flex-col items-end gap-2">
                    <Link
                        href="/my-orders"
                        className="text-xs font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                        My orders
                    </Link>
                    <span className="rounded-full bg-mist px-3 py-1.5 text-xs font-semibold text-muted">
                        {itemCount} items
                    </span>
                </div>
            </div>

            {addtocart.length > 0 && (
                <div className="flex flex-wrap justify-end gap-2 border-b border-line px-4 py-2">
                    {hasSoldOut && (
                        <button type="button" className="btn-mini" onClick={removeSoldOut}>
                            Remove sold out
                        </button>
                    )}
                    <button type="button" className="btn-mini" onClick={resetOrder}>
                        Reset order
                    </button>
                </div>
            )}

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3 max-h-64 lg:max-h-none">
                {addtocart.length === 0 ? (
                    <div className="flex h-full min-h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-soft p-8 text-center lg:min-h-48">
                        <p className="mt-3 text-sm font-semibold">
                            Your cart is empty
                        </p>
                        <p className="mt-1 max-w-44 text-xs leading-5 text-muted">
                            Pick something cute from the catalog to start an
                            order.
                        </p>
                    </div>
                ) : (
                    addtocart.map((card) => (
                        <AddtoCard
                            key={card.id}
                            id={card.id}
                            name={card.name}
                            quantity={card.order}
                            price={card.price}
                            availableQty={card.qty}
                            available={card.available}
                            image={card.image}
                            removecart={removecart}
                            modifycart={modifycart}
                        />
                    ))
                )}
            </div>

            <Totalprice
                Total={total}
                checkout={checkout}
                disabled={addtocart.length === 0 || reservationPending}
                pending={reservationPending}
                taxPercent={taxPercent}
            />
        </section>
    );
}

export default POSLeft;
