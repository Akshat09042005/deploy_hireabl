'use client';
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogIn, UserPlus, Briefcase, User } from 'lucide-react';

const AuthHeader: React.FC = () => {
    const [searchParams] = useSearchParams();
    const roleParam = searchParams.get('role');
    const [isHovered, setIsHovered] = useState(false);
    
    const currentRole = roleParam === 'employer' ? 'employer' : 'employee';
    
    const oppositeRole = currentRole === 'employer' ? 'employee' : 'employer';
    const displayWord = currentRole === 'employer' ? 'Employee?' : 'Employer?';

    return (
        <div className="nav-header bg-transparent shadow-none border-0">
            <div className="nav-top w-100">
                <Link to="/">
                    <img src="/logo.png" alt="logo" className="" style={{ height: '240px', marginTop: '20px' }} />
                </Link>
                <button className="nav-menu me-0 ms-auto"></button>

                <div className="header-btn d-none d-lg-flex align-items-center ms-auto">
                    <div 
                        className="position-relative me-3"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    >
                        <div className="fw-600 font-xssss text-grey-700 hover:text-dark hover:bg-gray-100 transition-all rounded-lg px-3 py-2 cursor-pointer d-flex align-items-center outline-none ">
                            {currentRole === 'employer' ? <User size={16} className="me-2" /> : <Briefcase size={16} className="me-2" />}
                            {displayWord}
                        </div>
                        {isHovered && (
                            <div className="position-absolute bg-white rounded-lg shadow-sm border-0 mt-1 p-2" style={{ top: '100%', right: 0, zIndex: 100, width: '120px' }}>
                                <div 
                                    onClick={() => window.location.href = `/login?role=${oppositeRole}`} 
                                    className="d-flex align-items-center justify-content-center font-xssss fw-600 text-grey-700 hover:text-dark hover:bg-gray-50 rounded-md py-2 transition-all cursor-pointer"
                                    style={{ margin: 0, position: 'relative' }}
                                >
                                    <LogIn size={14} className="me-2 text-gray-500" />
                                    <span>Login</span>
                                </div>
                                <div 
                                    onClick={() => window.location.href = `/register?role=${oppositeRole}`} 
                                    className="d-flex align-items-center justify-content-center font-xssss fw-600 text-grey-700 hover:text-dark hover:bg-gray-50 rounded-md py-2 transition-all cursor-pointer mt-1"
                                    style={{ margin: 0, position: 'relative' }}
                                >
                                    <UserPlus size={14} className="me-2 text-gray-500" />
                                    <span>Register</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <Link to={`/login?role=${currentRole}`} className="bg-dark text-white font-xsss p-2 w100 text-center lh-20 rounded-xl d-inline-block">Login</Link>
                    <Link to={`/register?role=${currentRole}`} className="bg-current text-white font-xsss p-2 w100 ms-2 text-center lh-20 rounded-xl d-inline-block">Register</Link>
                </div>
            </div>
        </div>
    );
};

export default AuthHeader;
