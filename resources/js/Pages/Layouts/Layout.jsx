import { usePage } from "@inertiajs/react";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "../../Components/Sidebar";
import Navbar from "../../Components/Navbar";

function Layout({ children, title, subtitle, bare = false }) {
    const { auth } = usePage().props;
    const themeName = auth?.user?.themes?.name || "light";
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const closeSidebar = useCallback(() => setSidebarOpen(false), []);

    useEffect(() => {
        document.documentElement.dataset.theme = themeName.toLowerCase();
    }, [themeName]);

    useEffect(() => {
        if (!sidebarOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [sidebarOpen]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) {
                setSidebarOpen(false);
            }
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <div className="min-h-screen bg-mist text-ink">
            <Sidebar open={sidebarOpen} onClose={closeSidebar} />

            <div className="flex min-h-screen flex-col md:pl-64">
                <Navbar onMenu={() => setSidebarOpen(true)} />

                <main
                    className={
                        bare
                            ? "flex-1"
                            : "flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-10 lg:py-8"
                    }
                >
                    {title && (
                        <header className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
                            <div>
                                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-muted">
                                    Shopkeeper
                                </p>
                                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
                                    {title}
                                </h1>
                            </div>

                            {subtitle && (
                                <p className="max-w-md text-sm leading-6 text-muted">
                                    {subtitle}
                                </p>
                            )}
                        </header>
                    )}

                    {children}
                </main>

            </div>
        </div>
    );
}

export default Layout;
