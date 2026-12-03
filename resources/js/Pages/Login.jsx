import { useEffect } from "react";
import Form from "../Components/Form";

const Login = () => {
    useEffect(() => {
        document.documentElement.dataset.theme = "light";
    }, []);

    return (
        <div className="grid min-h-svh bg-mist lg:grid-cols-2">
            <div className="login-brand-panel relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex">
                <div className="relative flex items-center gap-3">
                    <img
                        src="/kitty.png"
                        alt="Shop mascot"
                        className="h-12 w-12 rounded-2xl bg-white object-cover p-1"
                    />
                    <div>
                        <p className="text-lg font-semibold leading-none">
                            Mochi POS
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/40">
                        A tiny shop system
                    </p>
                    <h1 className="mt-4 max-w-md text-5xl font-semibold leading-[1.05] tracking-tight">
                        Simple sales.
                        <br />
                        Cute details.
                    </h1>
                    <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
                        Products, carts, invoices and your team in one calm
                        workspace.
                    </p>
                </div>

            </div>

            <div className="flex items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-sm">
                    <div className="mb-8 flex items-center gap-3 lg:hidden">
                        <img
                            src="/kitty.png"
                            alt="Shop mascot"
                            className="h-11 w-11 rounded-2xl border border-line bg-paper object-cover p-1"
                        />
                        <div>
                            <p className="text-sm font-semibold leading-none">
                                Mochi POS
                            </p>
                        </div>
                    </div>

                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
                        Welcome back
                    </p>
                    <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                        Sign in
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-muted">
                        Use your shop account to continue.
                    </p>

                    <div className="mt-8">
                        <Form url="Login" />
                    </div>

                    <p className="mt-6 text-center text-xs text-muted">
                        Protected by your shop account.
                    </p>

                </div>
            </div>
        </div>
    );
};

export default Login;
