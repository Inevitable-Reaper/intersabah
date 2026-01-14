'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    console.log("Login Component Mounted");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("----- LOGIN SUBMIT CLICKED -----");
    console.log("Form Data being sent:", { username: form.username, password: "***" });
    
    setIsLoading(true);

    try {
      console.log("Attempting fetch to '/api/auth/login'...");
      
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      console.log("Fetch response received. Status:", res.status);

      // We define data here so we can log it even if the request fails
      let data;
      try {
          data = await res.json();
          console.log("Server Response Body:", data);
      } catch (jsonError) {
          console.error("Could not parse JSON response:", jsonError);
          alert("Server returned an invalid response (not JSON).");
          return;
      }

      if (res.ok) {
        console.log("Login SUCCESS. Redirecting to /avatar...");
        router.push('/avatar'); 
      } else {
        console.warn("Login FAILED. Reason:", data.message);
        alert(data.message || "Invalid Credentials");
      }
    } catch (error) {
      console.error("NETWORK/CODE ERROR during fetch:", error);
      alert("Something went wrong. Check console.");
    } finally {
      setIsLoading(false);
      console.log("----- END SUBMIT ACTION -----");
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <input 
            type="text"
            placeholder="Username" 
            value={form.username}
            onChange={e => {
                console.log("Username input:", e.target.value);
                setForm({...form, username: e.target.value});
            }} 
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={form.password}
            onChange={e => {
                // Don't log actual password, just that it changed
                console.log("Password input changed");
                setForm({...form, password: e.target.value});
            }} 
            required
          />
          <button type="submit" disabled={isLoading} style={{ opacity: isLoading ? 0.7 : 1 }}>
            {isLoading ? 'Logging In...' : 'Login'}
          </button>
        </form>

        <div className="auth-link">
          Don't have an account? <Link href="/register">Register</Link>
        </div>
      </div>
    </main>
  );
}