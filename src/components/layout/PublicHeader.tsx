import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X } from 'lucide-react';
import Button from '../ui/Button';

export const PublicHeader: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Facilities', path: '/facilities' },
    { name: 'Announcements', path: '/announcements' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Volunteer', path: '/volunteer' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-teal-600 focus:outline-none">
            <Heart className="w-6 h-6 fill-teal-600" />
            <span className="font-heading text-lg font-black tracking-tight text-zinc-900">
              ElderCare<span className="text-teal-600">Connect</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-semibold transition-colors focus:outline-none ${
                  isActive(link.path)
                    ? 'text-teal-600'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Action CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-zinc-500 hover:text-zinc-800 mr-2">
              Staff Portal
            </Link>
            <Link to="/donate">
              <Button variant="primary" className="rounded-full">
                Sponsor & Donate
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-100 bg-white p-4 flex flex-col gap-3 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-semibold p-2 rounded-lg transition-colors ${
                isActive(link.path)
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="h-px bg-zinc-100 my-1" />
          <Link
            to="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-semibold p-2 text-zinc-500 hover:text-zinc-800"
          >
            Staff Portal Login
          </Link>
          <Link to="/donate" onClick={() => setMobileMenuOpen(false)}>
            <Button variant="primary" className="w-full rounded-full">
              Sponsor & Donate
            </Button>
          </Link>
        </div>
      )}
    </header>
  );
};
export default PublicHeader;
