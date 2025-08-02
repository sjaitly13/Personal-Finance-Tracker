import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Home, CreditCard, PieChart, BarChart3, User, Menu } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Link to="/" className="navbar-brand">
            $FinanceTracker
          </Link>

          {user ? (
            <>
              <ul className="navbar-nav">
                <li>
                  <Link 
                    to="/" 
                    className={`nav-link ${isActive('/') ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <Home size={18} />
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/transactions" 
                    className={`nav-link ${isActive('/transactions') ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <CreditCard size={18} />
                    Transactions
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/budgets" 
                    className={`nav-link ${isActive('/budgets') ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <PieChart size={18} />
                    Budgets
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/analytics" 
                    className={`nav-link ${isActive('/analytics') ? 'active' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <BarChart3 size={18} />
                    Analytics
                  </Link>
                </li>
              </ul>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: 'rgba(139, 92, 246, 0.1)',
                  borderRadius: '0.5rem',
                  color: 'var(--primary-purple)',
                  fontWeight: '500'
                }}>
                  <User size={16} />
                  {user.username}
                </div>
                <button 
                  onClick={logout}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/login" className="btn btn-primary">
                Login
              </Link>
              <Link to="/register" className="btn btn-secondary">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar; 