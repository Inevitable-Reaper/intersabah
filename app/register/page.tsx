'use client';
 
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import intlTelInput from 'intl-tel-input';
import 'intl-tel-input/build/css/intlTelInput.css';
 
export default function Register() {
  const router = useRouter();
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const itiRef = useRef<any>(null);
 
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    username: '',
    password: ''
  });

  const [isLoading, setIsLoading] = useState(false);
 
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
 
  useEffect(() => {
    console.log("Register Component Mounted");
    if (phoneInputRef.current) {
      itiRef.current = intlTelInput(phoneInputRef.current, {
        initialCountry: 'in',
        separateDialCode: true,
        utilsScript:
          'https://cdn.jsdelivr.net/npm/intl-tel-input@17.0.21/build/js/utils.js',
      });
      console.log("International Telephone Input initialized");
    }
 
    return () => {
      itiRef.current?.destroy();
    };
  }, []);
 
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Log helpful but not sensitive info (like password length instead of value)
    const valueLog = e.target.name === 'password' ? '***' : e.target.value;
    console.log(`Input Change - ${e.target.name}:`, valueLog);
    
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("----- REGISTER SUBMIT CLICKED -----");
    
    // 1. Validation Checks
    if (!emailRegex.test(formData.email)) {
      console.error("Validation Failed: Invalid Email Format", formData.email);
      alert('Please enter a valid email address');
      return;
    }
 
    if (!itiRef.current) {
        console.error("Critical Error: Phone input ref is null");
        alert("Internal Error: Phone input not loaded");
        return;
    }

    if (!itiRef.current.isValidNumber()) {
      const errorCode = itiRef.current?.getValidationError();
      console.error('Validation Failed: Phone number invalid. Error Code:', errorCode);
      alert('Please enter a valid phone number');
      return;
    }
 
    const finalData = {
      ...formData,
      phone: itiRef.current.getNumber(),
    };

    console.log("Validation Passed. Payload prepared:", finalData);
    setIsLoading(true); // Disable button to prevent double clicks
 
    try {
      console.log("Attempting fetch to '/api/auth/register'...");
      
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(finalData),
      });
 
      console.log("Fetch response received. Status:", res.status, res.statusText);

      const data = await res.json();
      console.log("Server Response Body:", data);
 
      if (res.ok) {
        console.log("Registration SUCCESS. Redirecting to login...");
        alert('Registration Successful! Please login.');
        router.push('/login');
      } else {
        console.warn("Registration FAILED. Server message:", data.message);
        alert(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error("NETWORK/CODE ERROR during fetch:", error);
      alert('Something went wrong. Check console for details.');
    } finally {
        setIsLoading(false);
        console.log("----- END SUBMIT ACTION -----");
    }
  };
 
  return (
    <main className="auth-page">
      <div className="auth-container">
        <h2>Create Account</h2>
 
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            onChange={handleChange}
            required
          />
 
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            onChange={handleChange}
            required
          />
 
          <div className="text-black">
            <input
              ref={phoneInputRef}
              type="tel"
              name="phone"
              placeholder="Phone Number"
              required
            />
          </div>
 
          <input
            type="text"
            name="username"
            placeholder="Username"
            onChange={handleChange}
            required
          />
 
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
          />
 
          <button type="submit" disabled={isLoading} style={{ opacity: isLoading ? 0.7 : 1 }}>
            {isLoading ? 'Processing...' : 'Register'}
          </button>
        </form>
 
        <div className="auth-link">
          Already have an account? <Link href="/login">Login</Link>
        </div>
      </div>
    </main>
  );
}