import Category_tb from "../Components/Category_tb";
import Category_modal from "../Components/Category_modal";
import Layout from "./Layouts/Layout";
import { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import Flash from "../Components/Flash";

function Category() {
    const { flash } = usePage().props;
    const [URL, setURL] = useState();
    const [category, setCategory] = useState({});

    const deleteCat = (event, payload) => {
        event.preventDefault();
        router.post("/delete/cat", payload);
    };

    const updateCat = (cat) => {
        setURL("/update/cat");
        setCategory(cat);
        document.getElementById("Category_modal").checked = true;
    };

    const insertCat = () => {
        setURL("/insert/cat");
        setCategory({});
        document.getElementById("Category_modal").checked = true;
    };

    return (
        <Layout
            title="Categories"
            subtitle="Keep your catalog tidy with simple, friendly groups."
        >
            <Flash flash={flash} />
            <Category_modal URL={URL} category={category} />
            <Category_tb
                category={category}
                updateCat={updateCat}
                insertCat={insertCat}
                deleteCat={deleteCat}
            />
        </Layout>
    );
}

export default Category;
