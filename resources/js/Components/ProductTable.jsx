import { router } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { productImageUrl } from "../utils/media";
import Pagination from "./Pagination";

const ProductTable = ({ products, deletURL, update, resetKey = "", emptyMessage = "No products yet." }) => {
    const [page, setPage] = useState(1);
    const pageSize = 10;
    const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const paginatedProducts = products.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    useEffect(() => setPage(1), [resetKey]);

    const deletepro = (event, id) => {
        event.preventDefault();
        setPage(1);
        router.post(deletURL, { id }, { preserveState: true, preserveScroll: true });
    };

    return (
        <div className="table-shell">
            <table className="data-table min-w-[860px]">
                <thead>
                    <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Description</th>
                        <th>Availability</th>
                        <th className="text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.length === 0 ? (
                        <tr>
                            <td
                                colSpan="6"
                                className="py-12 text-center text-sm text-muted"
                            >
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        paginatedProducts.map((data) => (
                            <tr key={data.id}>
                                <td>
                                    <div className="flex items-center gap-3">
                                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-mist">
                                            {data.image && (
                                                <img
                                                    src={productImageUrl(
                                                        data.image,
                                                    )}
                                                    alt={data.name}
                                                    className="relative h-full w-full object-cover"
                                                    onError={(event) =>
                                                        event.currentTarget.remove()
                                                    }
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-semibold">
                                                {data.name}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">
                                        {data.category?.name || "None"}
                                    </span>
                                </td>
                                <td className="font-semibold">
                                    ${Number(data.price).toFixed(2)}
                                </td>
                                <td className="max-w-56 truncate text-muted">
                                    {data.description || "—"}
                                </td>
                                <td>
                                    <span
                                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                                            (data.available == null || Boolean(Number(data.available))) && Number(data.qty) > 0
                                                ? "bg-mist text-ink"
                                                : "bg-red-50 text-red-700"
                                        }`}
                                    >
                                        {data.available != null && !Boolean(Number(data.available)) ? "Sold out" : Number(data.qty) > 0 ? "Available" : "Out of stock"}
                                    </span>
                                </td>
                                <td>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            className="btn-mini"
                                            onClick={() => update(data)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-danger"
                                            onClick={(event) =>
                                                deletepro(event, data.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
            <Pagination
                page={currentPage}
                pageSize={pageSize}
                total={products.length}
                onChange={setPage}
            />
        </div>
    );
};

export default ProductTable;
