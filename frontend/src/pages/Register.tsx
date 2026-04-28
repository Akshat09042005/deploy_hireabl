'use client';
import React, { Fragment, useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AuthHeader from '../components/AuthHeader';

const Register: React.FC = () => {
    const [searchParams] = useSearchParams();
    const roleParam = searchParams.get('role');
    const [role, setRole] = useState<'employee' | 'employer'>(
        roleParam === 'employer' ? 'employer' : 'employee'
    );

    useEffect(() => {
        if (roleParam === 'employer') {
            setRole('employer');
        } else {
            setRole('employee');
        }
    }, [roleParam]);

    return (
        <Fragment>
            <div className="main-wrap">
                <AuthHeader />



                <div className="row">
                    <div className="col-xl-5 d-none d-xl-block p-0 vh-100 bg-image-cover bg-no-repeat"
                        style={{ backgroundImage: `url("assets/images/login.svg")` }}></div>
                    <div className="col-xl-7 vh-100 align-items-center d-flex bg-white rounded-3 overflow-hidden">
                        <div className="card shadow-none border-0 ms-auto me-auto login-card">
                            <div className="card-body rounded-0 text-left">
                                
                                <h2 className="fw-700 display1-size display2-md-size mb-4">
                                    Create your account
                                </h2>
                                <div className="col-sm-12 p-0 text-center">
                                    <div className="form-group mb-3">
                                        <a href={`http://localhost:5051/api/v1/auth/google?role=${role}`} className="form-control text-left style2-input text-white fw-600 bg-facebook border-0 p-0 mb-3">
                                            <img src="assets/images/icon-1.png" alt="icon" className="ms-2 w40 mb-1 me-5" /> Sign up with Google
                                        </a>
                                    </div>
                                    <div className="form-group mb-3">
                                        <a href={`http://localhost:5051/api/v1/auth/microsoft?role=${role}`} className="form-control text-left style2-input text-white fw-600 bg-dark border-0 p-0 mb-3">
                                            <img src="assets/images/microsoft-icon.png" alt="icon" className="ms-2 w40 mb-1 me-5" style={{ borderRadius: '5px' }} /> Sign up with Microsoft
                                        </a>
                                    </div>
                                    <div className="form-group mb-4">
                                        <a href={`http://localhost:5051/api/v1/auth/linkedin?role=${role}`} className="form-control text-left style2-input text-white fw-600 bg-twiiter border-0 p-0 ">
                                            <img src="assets/images/linkedin.png" alt="icon" className="ms-2 w40 mb-1 me-5" /> Sign up with LinkedIn
                                        </a>
                                    </div>
                                    
                                    <h6 className="text-grey-500 font-xsss fw-500 mt-4 mb-0 lh-32">Already have an account? <Link to="/login" className="fw-700 ms-1">Login</Link></h6>
                                </div>

                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </Fragment>
    );
};

export default Register;