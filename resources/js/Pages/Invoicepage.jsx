import Invoice from "../Components/Invoice";
import { usePage } from "@inertiajs/react";
import Layout from "./Layouts/Layout";

function Invoicepage() {
    const invoice = usePage().props.Invoice || [];

    return (
        <Layout
            title="Invoices"
            subtitle="A clean record of everything that has left the counter."
        >
            <Invoice invoice={invoice} />
        </Layout>
    );
}

export default Invoicepage;
