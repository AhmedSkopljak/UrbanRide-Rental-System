import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppContext } from '../context/AppContext.jsx';

export const AdminOnlyRoute = () => {
    const { isAdmin, loading } = useAppContext();

    if (loading) return null;

    return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
};

export const PublicAndUserRoute = () => {
    const { isAdmin, loading } = useAppContext();

    if (loading) return null;

    return isAdmin ? <Navigate to="/admin" replace /> : <Outlet />;
};