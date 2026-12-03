export default function Pagination({ page, pageSize = 10, total, onChange }) {
    const pageCount = Math.max(1, Math.ceil(total / pageSize));

    if (pageCount < 2) return null;

    const firstRow = (page - 1) * pageSize + 1;
    const lastRow = Math.min(page * pageSize, total);

    return (
        <nav
            aria-label="Table pagination"
            className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm"
        >
            <p className="text-muted">
                Showing {firstRow}–{lastRow} of {total}
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onChange(Math.max(1, page - 1))}
                    disabled={page <= 1}
                >
                    Previous
                </button>
                <span className="min-w-20 text-center text-xs text-muted">
                    Page {page} of {pageCount}
                </span>
                <button
                    type="button"
                    className="btn-mini"
                    onClick={() => onChange(Math.min(pageCount, page + 1))}
                    disabled={page >= pageCount}
                >
                    Next
                </button>
            </div>
        </nav>
    );
}
