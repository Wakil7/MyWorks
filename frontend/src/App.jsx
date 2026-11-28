
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import GuestRoute from './components/GuestRoute.jsx';
import Navbar from './components/Navbar.jsx';
import SignUp from './pages/SignUp.jsx';
import Login from './pages/Login.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Lists from './pages/Lists.jsx';
import Tasks from './pages/Tasks.jsx';
import Profile from './pages/Profile.jsx';
import { ToastProvider } from './components/CustomToast.jsx';


function App() {
    return (
        <ToastProvider>
            <BrowserRouter>
                <Navbar />
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<Lists />} />
                        <Route path="/tasks/:listId" element={<Tasks />} />
                        <Route path="/profile" element={<Profile />} />
                    </Route>
                    <Route element={<GuestRoute />}>
                        <Route path="/signup" element={<SignUp />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </ToastProvider>
    );
}


export default App
