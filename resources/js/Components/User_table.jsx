import { router } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import { userImageUrl } from "../utils/media";
import Pagination from "./Pagination";

const UserTable = ({ users, setURL, changeState1, changeState2 }) => {
    const All_User = users || [];
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const filteredUsers = useMemo(() => {
        const needle = query.trim().toLowerCase();

        if (!needle) {
            return All_User;
        }

        return All_User.filter((user) => {
            return [user.name, user.email, user.role?.name, user.themes?.name]
                .filter(Boolean)
                .some((value) => String(value).toLowerCase().includes(needle));
        });
    }, [All_User, query]);

    useEffect(() => setPage(1), [query]);
    const pageCount = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const currentPage = Math.min(page, pageCount);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
    );

    function insertUser() {
        setURL("/insert/user");
        changeState1();
        document.getElementById("UserModal").checked = true;
    }

    const user_delete = (event, id) => {
        event.preventDefault();
        router.post("/user_delete", { id });
    };

    return (
        <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                        aria-hidden="true"
                    >
                        <circle cx="11" cy="11" r="7" />
                        <path d="m20 20-3.5-3.5" />
                    </svg>
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search members by name, email or role…"
                        aria-label="Search team members"
                        className="field h-11 pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear member search"
                            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-xs text-muted transition hover:bg-mist hover:text-ink"
                        >
                            ✕
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={insertUser}
                    className="btn-solid shrink-0"
                >
                    + Add member
                </button>
            </div>

            <div className="mb-3 flex items-center justify-between text-xs text-muted">
                <p>
                    {filteredUsers.length} of {All_User.length} members
                </p>
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="font-semibold text-ink underline-offset-4 hover:underline"
                    >
                        Clear search
                    </button>
                )}
            </div>

            <div className="table-shell">
                <table className="data-table min-w-[760px]">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Theme</th>
                            <th className="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="py-12 text-center text-sm text-muted"
                                >
                                    {query
                                        ? `No members match “${query}”.`
                                        : "No team members yet. Add your first member."}
                                </td>
                            </tr>
                        ) : (
                            paginatedUsers.map((u) => {
                                const avatar = userImageUrl(u.image);

                                return (
                                    <tr key={u.id}>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-mist">
                                                    <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-ink/30">
                                                        {u.name
                                                            ?.charAt(0)
                                                            ?.toUpperCase() || "?"}
                                                    </div>
                                                    {avatar && (
                                                        <img
                                                            src={avatar}
                                                            alt={u.name}
                                                            className="relative h-full w-full object-cover"
                                                            onError={(event) =>
                                                                event.currentTarget.remove()
                                                            }
                                                        />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-semibold">
                                                        {u.name}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">
                                                {u.email}
                                            </span>
                                        </td>
                                        <td className="text-muted">
                                            {u.role?.name || "Member"}
                                        </td>
                                        <td className="text-muted">
                                            {u.themes?.name || "Default"}
                                        </td>
                                        <td>
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    className="btn-mini"
                                                    onClick={() =>
                                                        changeState2(u)
                                                    }
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-danger"
                                                    onClick={(event) =>
                                                        user_delete(
                                                            event,
                                                            u.id,
                                                        )
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
                <Pagination
                    page={currentPage}
                    pageSize={pageSize}
                    total={filteredUsers.length}
                    onChange={setPage}
                />
            </div>
        </>
    );
};

export default UserTable;
