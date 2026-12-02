import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAuthToken } from "../utils/auth";

const ProtectedRoute = () => {
    const location = useLocation();
    const token = getAuthToken();

    if (!token) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    return <Outlet />;
};

export default ProtectedRoute;