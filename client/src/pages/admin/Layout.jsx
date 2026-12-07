import React from 'react';
import NavbarAdmin from "../../components/admin/NavbarAdmin.jsx";
import Sidebar from "../../components/admin/Sidebar.jsx";
import { Outlet } from "react-router-dom";

function Layout() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50/40">
            <NavbarAdmin />
            <div className="flex-1 flex flex-col md:flex-row">
                <Sidebar />
                <main className="flex-1 min-w-0 overflow-x-hidden">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default Layout;