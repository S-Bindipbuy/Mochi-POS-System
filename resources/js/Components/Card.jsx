import { productImageUrl } from "../utils/media";

function ProductCard({ addcart, name, id, image, price, category, qty = 0, available = true }) {
    const canOrder = available !== false && Number(qty) > 0;
    const card = { id, name, price, image, qty, available, total: price };
    const imageUrl = productImageUrl(image);

    return (
        <article
            className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-paper transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_50px_-30px_rgba(0,0,0,0.45)]"
            id={id}
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="relative h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(event) => event.currentTarget.remove()}
                    />
                )}
                <span className="absolute left-3 top-3 rounded-full bg-paper/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink backdrop-blur">
                    {category?.name || "Uncategorized"}
                </span>
                {!canOrder ? (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                        Sold out
                    </span>
                ) : Number(qty) <= 5 ? (
                    <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-950">
                        {qty} left
                    </span>
                ) : null}
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-semibold leading-tight">
                        {name}
                    </h2>
                    <span className="whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
                        ${Number(price).toFixed(2)}
                    </span>
                </div>

                <button
                    type="button"
                    className="btn-solid mt-auto w-full disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => addcart(card)}
                    disabled={!canOrder}
                >
                    {!canOrder ? "Sold out" : <>Add to cart <span>+</span></>}
                </button>
            </div>
        </article>
    );
}

export default ProductCard;
