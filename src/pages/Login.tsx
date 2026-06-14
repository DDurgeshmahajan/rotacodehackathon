import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, LogIn } from 'lucide-react';
import { auth, googleProvider } from '../services/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { motion } from 'framer-motion';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const intentType = queryParams.get('type') || 'rotaractor';

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const processUserAndRedirect = async (user: any) => {
    try {
      const userRef = doc(db, 'USERS', user.uid);
      const userDoc = await getDoc(userRef);
      let accountType = intentType;

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || user.email,
          accountType: intentType,
          createdAt: new Date().toISOString()
        });
      } else {
        if (userDoc.data().accountType) {
          accountType = userDoc.data().accountType;
        } else {
          await setDoc(userRef, { accountType: 'rotaractor' }, { merge: true });
          accountType = 'rotaractor';
        }
      }

      if (accountType === 'participant') {
        navigate('/participant-events');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Error setting up user doc:", err);
      navigate('/dashboard'); // fallback
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      let userCredential;
      if (isRegistering) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }
      await processUserAndRedirect(userCredential.user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      await processUserAndRedirect(userCredential.user);
    } catch (err: any) {
      setError('Google login failed.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--bg-primary)' }}>

      {/* Left Panel - Illustration */}
      <div style={{ flex: 1, display: 'block', position: 'relative', overflow: 'hidden', background: 'var(--color-navy-dark)' }} className="hide-on-mobile">
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url("https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80")', backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.4 }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, rgba(15,23,42,0.9) 0%, rgba(197,26,74,0.8) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 10, padding: '60px', display: 'flex', flexDirection: 'column', height: '100%', color: 'var(--color-white)' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.7)' }}>
            <ArrowLeft size={20} /> Back to Home
          </Link>

          <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ fontSize: '3.5rem', marginBottom: '24px', color: 'var(--color-white)' }}
            >
              Manage your club<br />like a pro.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              style={{ fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)', maxWidth: '400px', lineHeight: 1.6 }}
            >
              RotaractEvent gives you the tools to track attendance, manage events, and boost member engagement in one beautiful platform.
            </motion.p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative' }}>

        {/* Mobile Back Button */}
        <Link to="/" style={{ position: 'absolute', top: '20px', left: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }} className="show-on-mobile">
          <ArrowLeft size={20} /> Home
        </Link>

        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: '400px' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ width: '56px', height: '56px', background: 'var(--gradient-primary)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: 'var(--shadow-colored)' }}>
              <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.5rem', fontFamily: 'Outfit' }}>RC</span>
            </div>
            <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
              {isRegistering ? 'Create an account' : 'Welcome back'}
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {isRegistering ? 'Enter your details to get started' : 'Please enter your details to sign in'}
            </p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ backgroundColor: '#FEE2E2', color: 'var(--color-danger)', padding: '12px 16px', borderRadius: '12px', marginBottom: '24px', fontSize: '0.9rem', border: '1px solid #FCA5A5' }}>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleEmailAuth}>
            <div className="input-group">
              <label className="input-label">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="input-label" style={{ marginBottom: 0 }}>Password</label>
                {!isRegistering && <a href="#" style={{ fontSize: '0.85rem', fontWeight: 500 }}>Forgot password?</a>}
              </div>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', marginTop: '8px', fontSize: '1.05rem' }}>
              {isRegistering ? 'Sign Up' : 'Sign In'}
            </button>
          </form>

          <div style={{ margin: '24px 0', display: 'flex', alignItems: 'center', color: 'var(--text-tertiary)' }}>
            <hr style={{ flex: 1, borderTop: '1px solid var(--border-light)', borderBottom: 'none' }} />
            <span style={{ padding: '0 16px', fontSize: '0.85rem', fontWeight: 500 }}>OR</span>
            <hr style={{ flex: 1, borderTop: '1px solid var(--border-light)', borderBottom: 'none' }} />
          </div>

          <button onClick={handleGoogleLogin} className="btn btn-outline" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '12px', fontWeight: 500 }}>
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '20px' }} />
            Sign in with Google
          </button>

          <p style={{ textAlign: 'center', marginTop: '32px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsRegistering(!isRegistering)}
              style={{ background: 'none', border: 'none', color: 'var(--color-cranberry)', fontWeight: 600, cursor: 'pointer', padding: 0, fontSize: '0.95rem' }}
            >
              {isRegistering ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </motion.div>

      </div>

      {/* Quick Mobile Styles Injection */}
      <style>{`
        @media (max-width: 768px) {
          .hide-on-mobile { display: none !important; }
        }
        @media (min-width: 769px) {
          .show-on-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default Login;
