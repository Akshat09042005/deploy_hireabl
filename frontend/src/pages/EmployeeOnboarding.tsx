import React, { useState, useEffect, Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Country, State, City } from 'country-state-city';
import * as pdfjsLib from 'pdfjs-dist';
import { X, ChevronDown } from 'lucide-react';


pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const SKILLS_LIST = [
    "Software Development",
    "Web Development",
    "Mobile App Development",
    "Data Science & Analytics",
    "Artificial Intelligence & Machine Learning",
    "Cybersecurity",
    "Cloud Computing & DevOps",
    "Database Management",
    "IT Support & Networking",
    "QA & Testing",
    "Sales",
    "Business Development",
    "Marketing",
    "Digital Marketing",
    "Operations Management",
    "Project Management",
    "Product Management",
    "Strategy & Consulting",
    "Entrepreneurship",
    "Accounting",
    "Financial Analysis",
    "Auditing",
    "Taxation",
    "Investment & Wealth Management",
    "Banking Operations",
    "Recruitment",
    "Talent Acquisition",
    "Employee Engagement",
    "Payroll & Compliance",
    "Training & Development",
    "Administration",
    "Graphic Design",
    "UI/UX Design",
    "Animation & Motion Graphics",
    "Video Editing",
    "Content Writing",
    "Copywriting",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Civil Engineering",
    "Production & Manufacturing",
    "Quality Control",
    "Maintenance & Operations",
    "Customer Support",
    "Customer Success",
    "Technical Support",
    "Client Relationship Management",
    "Procurement & Purchasing",
    "Inventory Management",
    "Logistics & Distribution",
    "Warehouse Management",
    "Medical Practice",
    "Nursing",
    "Pharmacy",
    "Healthcare Administration",
    "Biotechnology & Research",
    "Data Entry",
    "Research & Analysis",
    "Field Operations",
    "Freelancing",
    "Multi-Skilled / Generalist",
    "Legal Advisory",
    "Compliance & Risk Management",
    "Contract Management"
];

const EmployeeOnboarding: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [userData, setUserData] = useState({
        name: '', email: '', phone: '', country: '', state: '', city: '',
        qualification: '', primarySkills: [] as string[], companyName: '', designation: '', 
        experience: '', department: '', workEmail: '',
        hrEmail: '', managerEmail: '', hodEmail: ''
    });
    const [resumeName, setResumeName] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const [isSkillsDropdownOpen, setIsSkillsDropdownOpen] = useState(false);

    useEffect(() => {
        const storedName = localStorage.getItem('user_name') || '';
        const storedEmail = localStorage.getItem('user_email') || '';
        setUserData(prev => ({ ...prev, name: storedName, email: storedEmail }));
    }, []);

    const parseResume = async (file: File) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
            try {
                const pdf = await pdfjsLib.getDocument(typedarray).promise;
                let fullText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map((item: any) => item.str).join(' ');
                    fullText += pageText + '\n';
                }

                
                const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
                const phoneRegex = /(\+?\d{1,2}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g;
                
                const emails = fullText.match(emailRegex);
                const phones = fullText.match(phoneRegex);
                
                
                setUserData(prev => ({
                    ...prev,
                    email: emails?.[0] || prev.email,
                    phone: phones?.[0] || prev.phone
                }));

                
                if (fullText.toLowerCase().includes('experience')) {
                    
                    const expMatch = fullText.match(/(\d+)\+?\s*years?/i);
                    if (expMatch) setUserData(prev => ({ ...prev, experience: expMatch[1] }));
                }

                console.log('Parsed text:', fullText);
            } catch (err) {
                console.error('Error parsing PDF:', err);
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === 'application/pdf') {
            setResumeName(file.name);
            parseResume(file);
        }
    };

    const handleNext = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem('token');
        const baseUrl = 'http://localhost:5051/api/v1'; 

        try {
            if (step === 1) {
                await fetch(`${baseUrl}/employee/profile`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ country: userData.country, state: userData.state, city: userData.city })
                });
            } else if (step === 2) {
                await fetch(`${baseUrl}/employee/professional`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({
                        qualification: userData.qualification,
                        companyName: userData.companyName,
                        designation: userData.designation,
                        skills: userData.primarySkills,
                        yearsOfExperience: userData.experience,
                        workEmail: userData.workEmail
                    })
                });
            }
            setStep(step + 1);
        } catch (err) {
            console.error('Error saving step:', err);
            alert('Failed to save progress. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem('token');
        const baseUrl = 'http://localhost:5000/api/v1';

        try {
            await fetch(`${baseUrl}/employee/employer-details`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    hrEmail: userData.hrEmail,
                    managerEmail: userData.managerEmail,
                    hodEmail: userData.hodEmail
                })
            });
            console.log('Submitting Employee Onboarding:', userData);
            navigate('/home');
        } catch (err) {
            console.error('Error submitting form:', err);
            alert('Failed to complete onboarding. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const [pincode, setPincode] = useState('');
    const [selectedPhoneCode, setSelectedPhoneCode] = useState('91');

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
                                <h2 className="fw-700 display1-size display2-md-size mb-4 text-black">Employee Onboarding <br /><span className="font-xss text-grey-600">Step {step} of 3</span></h2>
                                
                                {step === 1 && (
                                    <form onSubmit={handleNext}>
                                        <div className="row mb-4">
                                            <div className="col-lg-12">
                                                <div className="card w-100 border-dashed border-grey-400 bg-white rounded-xxl p-5 text-center" style={{ borderStyle: 'dashed', borderWidth: '2px' }}>
                                                    <input type="file" className="d-none" id="resume_upload" accept=".pdf" onChange={handleResumeUpload} />
                                                    <label htmlFor="resume_upload" className="stretched-link pointer mb-0 d-block">
                                                        <i className="feather-upload-cloud font-xxl text-grey-500 mb-3 d-block"></i>
                                                        <span className="fw-600 text-grey-700 font-xsss d-block">
                                                            {resumeName ? `Resume Added: ${resumeName}` : 'Drag and drop or click to replace'}
                                                        </span>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Name <span className="text-danger">*</span></label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" value={userData.name} readOnly required />
                                            </div>
                                            <div className="col-lg-6 mb-3">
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
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Pincode  <span className="text-danger">*</span></label>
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

                                        <button type="submit" disabled={loading} className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important', opacity: loading ? 0.7 : 1 }}>
                                            {loading ? 'Saving...' : 'Next'}
                                        </button>
                                    </form>
                                )}

                                {step === 2 && (
                                    <form onSubmit={handleNext}>
                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Qualification <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Qualification" onChange={(e) => setUserData({...userData, qualification: e.target.value})} />
                                            </div>
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Primary Skills <span className="text-danger">*</span></label>
                                                <div className="position-relative">
                                                    <div 
                                                        className="form-control bg-white d-flex flex-wrap align-items-center" 
                                                        style={{ minHeight: '40px', borderRadius: '10px', padding: '5px 8px', cursor: 'pointer', height: 'auto' }}
                                                        onClick={() => setIsSkillsDropdownOpen(!isSkillsDropdownOpen)}
                                                    >
                                                        {userData.primarySkills.map(skill => (
                                                            <span key={skill} className="bg-current text-white rounded-pill me-1 mb-1 px-2 d-flex align-items-center font-xssss fw-500 lh-1" style={{ backgroundColor: '#0052FF', height: '26px' }}>
                                                                {skill}
                                                                <X size={12} className="ms-1 cursor-pointer hover:opacity-75" onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setUserData({...userData, primarySkills: userData.primarySkills.filter(s => s !== skill)});
                                                                }} />
                                                            </span>
                                                        ))}
                                                        {userData.primarySkills.length === 0 && <span className="text-grey-500 font-xsss fw-500 ms-2">Select skills...</span>}
                                                        <ChevronDown size={16} className="text-grey-500 ms-auto me-2" />
                                                    </div>

                                                    {isSkillsDropdownOpen && (
                                                        <div className="position-absolute bg-white border border-grey-200 shadow-sm w-100 mt-1" style={{ zIndex: 100, maxHeight: '250px', overflowY: 'auto', borderRadius: '10px' }}>
                                                            {SKILLS_LIST.filter(skill => !userData.primarySkills.includes(skill)).map(skill => (
                                                                <div 
                                                                    key={skill} 
                                                                    className="px-3 py-2 border-bottom border-light hover:bg-gray-50 font-xssss fw-500 cursor-pointer text-grey-700"
                                                                    onClick={() => {
                                                                        setUserData({...userData, primarySkills: [...userData.primarySkills, skill]});
                                                                    }}
                                                                >
                                                                    {skill}
                                                                </div>
                                                            ))}
                                                            {SKILLS_LIST.filter(skill => !userData.primarySkills.includes(skill)).length === 0 && (
                                                                <div className="px-3 py-2 font-xssss fw-500 text-grey-500 text-center">
                                                                    All skills selected
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Company Name <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Company Name" value={userData.companyName} onChange={(e) => setUserData({...userData, companyName: e.target.value})} />
                                            </div>
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Designation <span className="text-danger">*</span></label>
                                                <input type="text" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Designation" value={userData.designation} onChange={(e) => setUserData({...userData, designation: e.target.value})} />
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-lg-12 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Year of Experience (Optional)</label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="e.g. 5" onChange={(e) => setUserData({...userData, experience: e.target.value})} />
                                            </div>
                                        </div>
                                        <div className="row">
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Department (Optional)</label>
                                                <input type="text" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="Department" onChange={(e) => setUserData({...userData, department: e.target.value})} />
                                            </div>
                                            <div className="col-lg-6 mb-3">
                                                <label className="mont-font fw-600 font-xsss mb-2 text-black">Work Email (Optional)</label>
                                                <input type="email" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="you@company.com" onChange={(e) => setUserData({...userData, workEmail: e.target.value})} />
                                            </div>
                                        </div>
                                        <button type="submit" disabled={loading} className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important', opacity: loading ? 0.7 : 1 }}>
                                            {loading ? 'Saving...' : 'Next'}
                                        </button>
                                    </form>
                                )}

                                {step === 3 && (
                                    <form onSubmit={handleSubmit}>
                                        <p className="text-black font-xssss mb-3"></p>
                                        <div className="form-group mb-3 text-black">
                                            <label className="mont-font fw-600 font-xsss mb-2">HR Email <span className="text-danger">*</span></label>
                                            <input type="email" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="hr@company.com" onChange={(e) => setUserData({...userData, hrEmail: e.target.value})} />
                                        </div>
                                        <div className="form-group mb-3 text-black">
                                            <label className="mont-font fw-600 font-xsss mb-2 text-black">Reporting Manager Email <span className="text-danger">*</span></label>
                                            <input type="email" required className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="manager@company.com" onChange={(e) => setUserData({...userData, managerEmail: e.target.value})} />
                                        </div>
                                        <div className="form-group mb-3 text-black">
                                            <label className="mont-font fw-600 font-xsss mb-2">HOD Email (Optional)</label>
                                            <input type="email" className="form-control font-xsss fw-500 p-3 bg-white text-black" placeholder="hod@company.com" onChange={(e) => setUserData({...userData, hodEmail: e.target.value})} />
                                        </div>
                                        <button type="submit" disabled={loading} className="form-control text-center style2-input text-white fw-600 bg-current border-0 p-0 mb-3" style={{ backgroundColor: '#0052FF !important', opacity: loading ? 0.7 : 1 }}>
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

export default EmployeeOnboarding;
