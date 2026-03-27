// src/components/layout/MainLayout.tsx
import React, { useState, type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-seasalt dark:bg-eerie-black flex flex-col">
      {/* Header */}
      <header className="bg-white dark:bg-eerie-black border-b border-davys-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link
                to="/"
                className="text-xl font-bold text-black dark:text-seasalt"
                aria-label="DevAuth Home"
              >
                DevAuth
              </Link>
            </div>

            {/* Desktop Navigation */}
            {user ? (
              <div className="hidden md:flex items-center space-x-4">
                <nav className="flex space-x-4" aria-label="Main navigation">
                  <Link
                    to="/candidates"
                    className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-seasalt rounded px-2 py-1"
                  >
                    Candidates
                  </Link>
                  <Link
                    to="/pipelines"
                    className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-seasalt rounded px-2 py-1"
                  >
                    Pipelines
                  </Link>
                  <Link
                    to="/repositories"
                    className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-seasalt rounded px-2 py-1"
                  >
                    Repositories
                  </Link>
                  <Link
                    to="/analysis"
                    className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-seasalt rounded px-2 py-1"
                  >
                    Analysis
                  </Link>
                </nav>

                <div className="flex items-center space-x-4">
                  <span className="hidden lg:inline text-davys-gray dark:text-rose-quartz">
                    {user.firstName} {user.lastName}
                  </span>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    size="sm"
                    aria-label="Logout"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex space-x-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    Register
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            {user && (
              <div className="md:hidden flex items-center">
                <button
                  type="button"
                  className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-seasalt rounded-md p-2"
                  onClick={toggleMobileMenu}
                  aria-expanded={mobileMenuOpen}
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? (
                    <X className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Menu className="h-6 w-6" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {user && mobileMenuOpen && (
          <div className="md:hidden bg-white dark:bg-eerie-black border-t border-davys-gray">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/candidates"
                className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt block px-3 py-2 rounded-md text-base font-medium"
                onClick={closeMobileMenu}
              >
                Candidates
              </Link>
              <Link
                to="/pipelines"
                className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt block px-3 py-2 rounded-md text-base font-medium"
                onClick={closeMobileMenu}
              >
                Pipelines
              </Link>
              <Link
                to="/repositories"
                className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt block px-3 py-2 rounded-md text-base font-medium"
                onClick={closeMobileMenu}
              >
                Repositories
              </Link>
              <Link
                to="/analysis"
                className="text-davys-gray dark:text-rose-quartz hover:text-black dark:hover:text-seasalt block px-3 py-2 rounded-md text-base font-medium"
                onClick={closeMobileMenu}
              >
                Analysis
              </Link>
              <div className="border-t border-davys-gray pt-3 mt-3">
                <div className="flex items-center justify-between px-3">
                  <span className="text-davys-gray dark:text-rose-quartz">
                    {user.firstName} {user.lastName}
                  </span>
                  <Button
                    onClick={() => {
                      handleLogout();
                      closeMobileMenu();
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-eerie-black border-t border-davys-gray py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-davys-gray dark:text-rose-quartz text-sm">
            © {new Date().getFullYear()} DevAuth. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;