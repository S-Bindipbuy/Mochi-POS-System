function TotalPrice({ Total, checkout, disabled, pending = false, taxPercent = 0 }) {
    return (
        <div className="border-t border-line bg-soft p-4 sm:p-5">
            <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                        Total
                    </p>
                    <p className="mt-1 text-3xl font-semibold tracking-tight">
                        ${Total.toFixed(2)}
                    </p>
                </div>
                <span className="pb-1 text-xs text-muted">
                    Tax {Number(taxPercent).toFixed(2)}% at checkout
                </span>
            </div>

            <button
                type="button"
                className="btn-solid w-full py-3"
                onClick={checkout}
                disabled={disabled}
            >
                {pending ? "Securing stock…" : <>Check out <span>→</span></>}
            </button>
        </div>
    );
}

export default TotalPrice;
