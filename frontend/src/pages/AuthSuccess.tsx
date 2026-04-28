import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthSuccess: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const token = params.get('token');

        if (token) {
            localStorage.setItem('token', token);
            try {
                
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));

                const decoded = JSON.parse(jsonPayload);
                const role = decoded.role;
                
                
                localStorage.setItem('user_name', decoded.name || '');
                localStorage.setItem('user_email', decoded.email || '');

                if (role === 'employer') {
                    navigate('/employer-onboarding');
                } else if (role === 'employee') {
                    navigate('/employee-onboarding');
                } else {
                    navigate('/home');
                }
            } catch (e) {
                console.error("Token decoding failed", e);
                navigate('/home');
            }
        } else {
            navigate('/login?error=no_token');
        }
    }, [location, navigate]);

    return (
        <div className="vh-100 d-flex align-items-center justify-content-center">
            <div className="text-center">
                <div className="preloader-wrap">
                    <div className="preloader"></div>
                </div>
                <h4 className="fw-700 font-xss mt-4">Authenticating...</h4>
                <p className="text-grey-500 font-xssss">Please wait while we log you in.</p>
            </div>
        </div>
    );
};

export default AuthSuccess;
