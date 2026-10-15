import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const navigate = useNavigate();
    const currency = import.meta.env.VITE_CURRENCY;
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);
    const [pickupDate, setPickupDate] = useState('');
    const [returnDate, setReturnDate] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [cars, setCars] = useState([]);

    const fetchUser = async () => {
        if (!token) return;
        try {
            const { data } = await axios.get('/api/user/data', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (data.success) {
                setUser(data.user);

                // Izvlačimo vrijednost role
                const userRole = data.user.role !== undefined ? data.user.role : data.user.Role;

                // Admin je 1 u C# enumu (ili string "Admin" / "1")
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
        }
    }

    // Fetch all cars from db
    const fetchCars = async () => {
        try {
            const { data } = await axios.get('/api/Admin/cars');
            data.success ? setCars(data.cars || data.Cars) : toast.error(data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setIsAdmin(false);
        axios.defaults.headers.common['Authorization'] = '';
        toast.success('You have been logged out');
    };

    // useEffect to retrieve the token from localStorage
    useEffect(() => {
        const token = localStorage.getItem('token');
        setToken(token);
        fetchCars();
    }, []);

    // useEffect to fetch user data when token is available
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            fetchUser();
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