import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function GuestRoute(){

    const {isAuthenticated, loading} = useSelector(state=>state.auth);

    if (loading){
        return (
            <div>Loading...</div>
        )
    }

    if (isAuthenticated){
        return <Navigate to="/" replace/>
    }

    return <Outlet />
}