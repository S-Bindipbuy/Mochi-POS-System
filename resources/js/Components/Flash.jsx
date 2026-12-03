import { useEffect, useState } from "react";
import { usePage } from "@inertiajs/react";

export default function Flash({ flash }) {
    const success = flash?.success;
    const { errors = {} } = usePage().props;
    const validationError = Object.values(errors).flat()[0];
    const error = flash?.error || validationError;
    const [visible, setVisible] = useState(Boolean(success || error));

    useEffect(() => {
        setVisible(Boolean(success || error));
        if (!success && !error) return;

        const timeout = window.setTimeout(() => setVisible(false), 3500);
        return () => window.clearTimeout(timeout);
    }, [success, error]);

    if ((!success && !error) || !visible) {
        return null;
    }

    return (
        <div
            role="status"
            className={`fixed right-4 top-4 z-[100] flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${
                error
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-line bg-soft text-ink"
            }`}
        >
            <span className="mt-0.5 text-base leading-none">
                {error ? "!" : "✓"}
            </span>
            <p className="leading-6">{error || success}</p>
        </div>
    );
}
