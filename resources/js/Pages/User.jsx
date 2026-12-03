import { usePage } from "@inertiajs/react";
import UserTable from "../Components/User_table";
import UserModal from "../Components/Usermodal";
import { useState } from "react";
import Layout from "./Layouts/Layout";

const User = () => {
    const users = usePage().props?.users || [];
    const [URL, setURL] = useState();
    const [u, setu] = useState({});

    const changestate1 = () => {
        setURL("/insert/user");
        setu({});
    };

    const changestate2 = (value) => {
        setURL("/update/user");
        setu(value);
        document.getElementById("UserModal").checked = true;
    };

    return (
        <Layout
            title="Team"
            subtitle="The people behind the counter. Add members, roles and little profile pictures."
        >
            <UserModal u={u} URL={URL} />
            <UserTable
                changeState1={changestate1}
                changeState2={changestate2}
                users={users}
                setURL={setURL}
            />
        </Layout>
    );
};

export default User;
