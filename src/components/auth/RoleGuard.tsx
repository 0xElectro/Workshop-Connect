
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const RoleGuard = () => {
    const { user, userProfile, loading } = useAuth();

    if (loading) return <LoadingSpinner />;

    // If not logged in, redirect to login
    if (!user) return <Navigate to="/login" replace />;

    // If logged in but no profile/role, redirect to onboarding
    if (!userProfile || !userProfile.role) {
        return <Navigate to="/onboarding" replace />;
    }

    // Role exists, allow access
    return <Outlet />;
};
