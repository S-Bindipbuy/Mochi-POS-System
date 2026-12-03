import { useState } from "react";
import { usePage, router } from "@inertiajs/react";

const Form = ({ url }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { errors } = usePage().props;

    function Submit(form) {
        form.preventDefault();
        router.post(url, { email, password });
    }

    return (
        <form onSubmit={Submit} className="space-y-5">
            <div>
                <label htmlFor="email" className="label">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    onChange={(event) => setEmail(event.target.value)}
                    className="field"
                    placeholder="example@email.com"
                />
                {errors.email && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                        {errors.email}
                    </p>
                )}
            </div>

            <div>
                <label htmlFor="password" className="label">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    minLength={8}
                    onChange={(event) => setPassword(event.target.value)}
                    className="field"
                    placeholder="Enter your password"
                />
                {errors.password && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                        {errors.password}
                    </p>
                )}
            </div>

            <button className="btn-solid w-full py-3" type="submit">
                Sign in <span>→</span>
            </button>
        </form>
    );
};

export default Form;
