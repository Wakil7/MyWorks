import { GoogleLogin } from '@react-oauth/google';
// import axiosInstance from '../api/axiosInstance.js';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginGoogle } from '../features/auth/authSlice.js';

const GoogleSignIn = () => {

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const handleGoogleSuccess = async(credentialResponse) => {
        try{
            dispatch(loginGoogle({credentialResponse}));
            // console.log(response.data);
            navigate('/', {replace: true});
        }
        catch (err){
            console.error('Google authentication failed:', err.response?.data || err.message);
        }
    };

    return (
        <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={()=> console.log('Google Login Failed')}
        />
    );
};

export default GoogleSignIn;