import React, { useState, useEffect, Fragment } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Country, State, City } from 'country-state-city';

const EmployerOnboarding: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [userData, setUserData] = useState({
        name: '',
        email: '',
        phone: '',
        designation: '',
        companyName: '',
        companyWebsite: '',
        industry: '',
        companySize: '',
        city: '',
        state: '',
        country: '',
        taxId: '',
        gstNumber: '',
        authorized: false
    });
    const [loading, setLoading] = useState(false);
    const [pincode, setPincode] = useState('');
    const [selectedPhoneCode, setSelectedPhoneCode] = useState('91');

    useEffect(() => {
        const storedName = localStorage.getItem('user_name') || '';
        const storedEmail = localStorage.getItem('user_email') || '';
        setUserData(prev => ({
            ...prev,
            name: storedName,
            email: storedEmail
        }));
    }, []);

    const handlePincodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setPincode(val);
        if (val.length === 6) {
            try {
                const response = await fetch(`https://api.postalpincode.in/pincode/${val}`);
                const data = await response.json();
                if (data[0].Status === 'Success') {
                    const postOffice = data[0].PostOffice[0];
                    const stateName = postOffice.State;
                    const cityName = postOffice.District;
                    
                    const countryIso = 'IN';
                    const states = State.getStatesOfCountry(countryIso);
                    const foundState = states.find(s => s.name.toLowerCase().includes(stateName.toLowerCase()));
                    
                    setUserData(prev => ({
                        ...prev,
                        country: countryIso,
                        state: foundState?.isoCode || '',
                        city: cityName
                    }));
                }
            } catch (err) {
                console.error("Pincode fetch failed", err);
            }
        }
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        setUserData({ ...userData, phone: value });
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        setStep(step + 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        console.log('Submitting Employer Onboarding:', userData);
        
        try {
            const token = localStorage.getItem('token');
            const baseUrl = 'http://localhost:5051/api/v1';
            await fetch(`${baseUrl}/employer/profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(userData)
            });
            navigate('/home');
        } catch (err) {
            console.error(err);
            alert('Failed to save. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Fragment>
            <div className="main-wrap">
                <Link to="/" style={{ position: 'absolute', top: '-40px', left: '20px', zIndex: 1000 }}>
                    <img src="/logo.png" alt="logo" style={{ height: '240px' }} />
                </Link>

                <div className="row">
                    <div className="col-xl-5 d-none d-xl-block p-0 vh-100 bg-image-cover bg-no-repeat"
                        style={{ backgroundImage: `url("assets/images/login.svg")` }}></div>
                    
                    <div className="col-xl-7 vh-100 align-items-center d-flex bg-white rounded-3 overflow-hidden" style={{ overflowY: 'auto', display: 'block' }}>
                        <div className="card shadow-none border-0 ms-auto me-auto login-card w-100" style={{ marginTop: '100px', maxWidth: '800px' }}>
                            <div className="card-body rounded-0 text-left">
                                <h2 className="fw-700 display1-size display2-md-size mb-4 text-black">Employer Onboarding <br /><span className="font-xss text-grey-600">Step {step} of 3</span></h2>
                                
                                {step === 1 && (
                                    <form onSubmit={handleNext}>
                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Name <span className="text-danger">*</span></label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" value={userData.name} readOnly required />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Email <span className="text-danger">*</span></label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" value={userData.email} readOnly required />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Phone Number <span className="text-danger">*</span></label>
                                                <div className="d-flex">
                                                    <select 
                                                        className="form-control bg-white text-black" 
                                                        style={{ width: '100px', marginRight: '10px', height: '50px', borderRadius: '10px' }}
                                                        value={selectedPhoneCode}
                                                        onChange={(e) => setSelectedPhoneCode(e.target.value)}
                                                    >
                                                        {Country.getAllCountries().map(c => (
                                                            <option key={c.isoCode} value={c.phonecode}>+{c.phonecode} ({c.isoCode})</option>
                                                        ))}
                                                    </select>
                                                    <input 
                                                        type="text" 
                                                        required 
                                                        className="form-control font-xsss fw-500 p-3 bg-white text-black" 
                                                        placeholder="Enter Phone" 
                                                        value={userData.phone} 
                                                        onChange={handlePhoneChange} 
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Designation <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="e.g. Hiring Manager" value={userData.designation} onChange={(e) => setUserData({...userData, designation: e.target.value})} />
                                            </div>
                                        </div>

                                        <button type="submit" className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important' }}>
                                            Next
                                        </button>
                                    </form>
                                )}

                                {step === 2 && (
                                    <form onSubmit={handleNext}>
                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Company Name <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Enter Company Name" value={userData.companyName} onChange={(e) => setUserData({...userData, companyName: e.target.value})} />
                                            </div>
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Company Website </label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="https://..." value={userData.companyWebsite} onChange={(e) => setUserData({...userData, companyWebsite: e.target.value})} />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Industry <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="e.g. Technology" value={userData.industry} onChange={(e) => setUserData({...userData, industry: e.target.value})} />
                                            </div>
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Company Size </label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="e.g. 50-100" value={userData.companySize} onChange={(e) => setUserData({...userData, companySize: e.target.value})} />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Pincode <span className="text-danger">*</span></label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Enter 6-digit Pincode" value={pincode} onChange={handlePincodeChange} />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-4 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Country <span className="text-danger">*</span></label>
                                                <select 
                                                    className="form-control bg-white text-black" 
                                                    style={{ height: '50px', borderRadius: '10px' }} 
                                                    required 
                                                    value={userData.country} 
                                                    onChange={(e) => setUserData({...userData, country: e.target.value, state: '', city: ''})}
                                                >
                                                    <option value="">Select Country</option>
                                                    {Country.getAllCountries().map((country) => (
                                                        <option key={country.isoCode} value={country.isoCode}>{country.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-lg-4 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">State <span className="text-danger">*</span></label>
                                                <select 
                                                    className="form-control bg-white text-black" 
                                                    style={{ height: '50px', borderRadius: '10px' }} 
                                                    required 
                                                    value={userData.state} 
                                                    onChange={(e) => setUserData({...userData, state: e.target.value, city: ''})}
                                                >
                                                    <option value="">Select State</option>
                                                    {userData.country && State.getStatesOfCountry(userData.country).map((state) => (
                                                        <option key={state.isoCode} value={state.isoCode}>{state.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-lg-4 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">City <span className="text-danger">*</span></label>
                                                <select 
                                                    className="form-control bg-white text-black" 
                                                    style={{ height: '50px', borderRadius: '10px' }} 
                                                    required 
                                                    value={userData.city} 
                                                    onChange={(e) => setUserData({...userData, city: e.target.value})}
                                                >
                                                    <option value="">Select City</option>
                                                    {userData.country && userData.state && City.getCitiesOfState(userData.country, userData.state).map((city) => (
                                                        <option key={city.name} value={city.name}>{city.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <button type="submit" className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important' }}>
                                            Next
                                        </button>
                                    </form>
                                )}

                                {step === 3 && (
                                    <form onSubmit={handleSubmit}>
                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">GST Number <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Enter GST Number" value={userData.gstNumber} onChange={(e) => setUserData({...userData, gstNumber: e.target.value})} />
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Tax ID / PAN <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Enter Tax ID or PAN" value={userData.taxId} onChange={(e) => setUserData({...userData, taxId: e.target.value})} />
                                            </div>
                                        </div>

                                        <div className="row mb-4">
                                            <div className="col-lg-12">
                                                <div className="form-check">
                                                    <input type="checkbox" className="form-check-input" id="authCheck" checked={userData.authorized} onChange={(e) => setUserData({...userData, authorized: e.target.checked})} />
                                                    <label className="form-check-label font-xssss text-black" htmlFor="authCheck">
                                                        By proceeding, I confirm that I am authorized to verify employee details and provide performance ratings for my organization.
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <button type="submit" disabled={!userData.authorized || loading} className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important', opacity: loading ? 0.7 : 1 }}>
                                            {loading ? 'Submitting...' : 'Submit'}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
};

export default EmployerOnboarding;
