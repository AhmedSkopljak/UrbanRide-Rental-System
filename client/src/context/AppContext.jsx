import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

// Every Axios request automatically retrieves a fresh token from localStorage without race conditions
axios.interceptors.request.use((config) => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
        config.headers.Authorization = `Bearer ${savedToken}`;
    } else {
        delete config.headers.Authorization;
    }
    return config;
});

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const navigate = useNavigate();
    const currency = import.meta.env.VITE_CURRENCY;
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);
    const [pickupDate, setPickupDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);

    const logout = (silent = false) => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setIsAdmin(false);
        delete axios.defaults.headers.common['Authorization'];
        if (!silent) {
            toast.success('You have been logged out');
            navigate('/');
        }
    };

    const fetchUser = async (currentToken) => {
        const activeToken = currentToken || token || localStorage.getItem('token');
        if (!activeToken) {
            setLoading(false);
            return;
        }

        try {
            const { data } = await axios.get('/api/user/data', {
                headers: {
                    Authorization: `Bearer ${activeToken}`
                }
            });

            if (data.success) {
                setUser(data.user);

                const userRole = data.user.role !== undefined ? data.user.role : data.user.Role;

                const checkAdmin =
                    userRole === 1 ||
                    userRole === '1' ||
                    userRole === 'Admin' ||
                    userRole === 'admin';

                setIsAdmin(checkAdmin);
            } else {
                toast.error(data.message || "Session expired");
                logout();
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to fetch user data");
            logout();
        } finally {
            setLoading(false);
        }
    };

    const fetchCars = async () => {
        try {
            const { data } = await axios.get('/api/Admin/available-cars');
            data.success ? setCars(data.cars || data.Cars || []) : toast.error(data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    useEffect(() => {
        if (token) {
            setLoading(true);
            fetchUser(token);
        } else {
            setUser(null);
            setIsAdmin(false);
            setLoading(false);
        }
    }, [token]);

    const value = {
        navigate,
        currency,
        token,
        axios,
        setToken,
        user,
        setUser,
        showLogin,
        setShowLogin,
        isAdmin,
        setIsAdmin,
        loading,
        pickupDate,
        setPickupDate,
        returnDate,
        setReturnDate,
        cars,
        setCars,
        fetchUser,
        fetchCars,
        logout
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    return useContext(AppContext);
};