import React from 'react';
import NavbarAdmin from "../../components/admin/NavbarAdmin.jsx";
import Sidebar from "../../components/admin/Sidebar.jsx";
import {Outlet} from "react-router-dom";

function Layout() {
    return (
        <div className="flex flex-col">
            <NavbarAdmin />
            <div className="flex">
                <Sidebar />
                <Outlet />
            </div>
        </div>
    );
}

export default Layout;