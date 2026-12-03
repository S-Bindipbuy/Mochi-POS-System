import { productImageUrl } from "../utils/media";

const AddtoCard = ({ removecart, id, name, price, quantity = 1, availableQty, available = true, image, modifycart }) => {
    const qty = Number(quantity) || 1;
    const cart = { id, name, price, image };
    const imageUrl = productImageUrl(image);

    const add = () => {
        modifycart(cart, qty + 1);
    };

    const remove = () => {
        if (qty > 1) {
            modifycart(cart, qty - 1);
        }
    };

    return (
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-mist">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="relative h-full w-full object-cover"
                        onError={(event) => event.currentTarget.remove()}
                    />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="text-xs text-muted">
                    ${Number(price).toFixed(2)} each
                </p>
                <p className="mt-1 text-sm font-semibold">
                    ${(qty * price).toFixed(2)}
                </p>
            </div>

            <div className="flex flex-col items-center gap-1.5">
                <div className="flex items-center rounded-full border border-line">
                    <button
                        type="button"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-sm transition hover:bg-mist"
                        onClick={remove}
                        aria-label={`Decrease ${name}`}
                    >
                        −
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">
                        {qty}
                    </span>
                    <button
                        type="button"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-sm transition hover:bg-mist disabled:cursor-not-allowed disabled:opacity-40"
                        onClick={add}
                        disabled={
                            !available ||
                            (availableQty !== undefined && qty >= availableQty)
                        }
                        aria-label={`Increase ${name}`}
                    >
                        +
                    </button>
                </div>
                {availableQty !== undefined &&
                    (!available || availableQty <= 0) ? (
                    <span className="text-[10px] font-semibold text-red-700">
                        Sold out
                    </span>
                ) : availableQty > 0 &&
                    availableQty <= 3 && (
                    <span className="text-[10px] text-muted">
                        Only {availableQty} left
                    </span>
                )}

                <button
                    type="button"
                    className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted transition hover:text-ink"
                    onClick={() => removecart(id)}
                >
                    Remove
                </button>
            </div>
        </div>
    );
};

export default AddtoCard;
