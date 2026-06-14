import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: scrolled ? '12px 20px' : '20px 20px',
        transition: 'padding 0.3s ease',
      }}
    >
      <div className={`container ${scrolled ? 'glass' : ''}`} style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '12px 24px',
          borderRadius: '99px',
          backgroundColor: scrolled ? 'var(--bg-glass)' : 'transparent',
          border: scrolled ? '1px solid rgba(255,255,255,0.5)' : '1px solid transparent',
        }}>
        
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '36px', height: '36px', background: 'var(--gradient-primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'var(--color-white)', boxShadow: 'var(--shadow-md)' }}>
            RC
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'Outfit', color: 'var(--color-navy)' }}>
            Rotaract<span style={{ color: 'var(--color-cranberry)' }}>OS</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }} className="nav-links">
          <a href="#features" style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Features</a>
          <a href="#impact" style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.95rem' }}>Impact</a>
          
          <Link to="/login" className="btn btn-primary" style={{ padding: '10px 24px', fontSize: '0.95rem' }}>
            Dashboard Login
          </Link>
        </div>

      </div>
    </motion.nav>
  );
};

export default Navbar;
