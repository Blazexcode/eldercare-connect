import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Phone, Mail, MapPin } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-zinc-900 text-zinc-400 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2 text-teal-500 focus:outline-none">
              <Heart className="w-5 h-5 fill-teal-500" />
              <span className="font-heading text-base font-bold tracking-tight text-white">
                ElderCare<span className="text-teal-500">Connect</span>
              </span>
            </Link>
            <p className="text-sm text-zinc-500">
              Streamlining resident care, daily medication checklists, and outreach volunteer opportunities for a healthier elderly home community.
            </p>
          </div>

          {/* Links */}
            <h4 className="text-sm font-bold text-white mb-2">Quick Navigation</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex flex-col gap-2">
                <Link to="/about" className="hover:text-white transition-colors">About Us</Link>
                <Link to="/services" className="hover:text-white transition-colors">Our Services</Link>
                <Link to="/facilities" className="hover:text-white transition-colors">Facilities</Link>
                <Link to="/gallery" className="hover:text-white transition-colors">Life Gallery</Link>
              </div>
              <div className="flex flex-col gap-2">
                <Link to="/announcements" className="hover:text-white transition-colors">Notices</Link>
                <Link to="/volunteer" className="hover:text-white transition-colors">Volunteer</Link>
                <Link to="/donate" className="hover:text-white transition-colors">Donations</Link>
                <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
              </div>
            </div>

          {/* Contacts */}
          <div className="flex flex-col gap-3 text-sm">
            <h4 className="text-sm font-bold text-white mb-2">Contact Details</h4>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
              <span>123, Peace Villa Road, Kakkanad, Kochi, Kerala - 682030</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-500 shrink-0" />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-500 shrink-0" />
              <span>info@eldercareconnect.org</span>
            </div>
          </div>

          {/* Support Helpline */}
          <div className="bg-zinc-800/40 border border-zinc-800 p-4 rounded-xl flex flex-col gap-2">
            <h4 className="text-xs font-bold text-rose-500 uppercase tracking-widest">Emergency Care Helpline</h4>
            <p className="text-lg font-black text-white tracking-wider">+91 94470 11223</p>
            <p className="text-xs text-zinc-500">Available 24/7 for urgent resident queries or medical coordinates.</p>
          </div>
        </div>

        <div className="h-px bg-zinc-800 my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>&copy; {new Date().getFullYear()} ElderCare Connect. Developed as a Societal Internship project.</span>
          <div className="flex gap-4">
            <Link to="/login" className="hover:text-zinc-300">Staff Portal Login</Link>
            <span>|</span>
            <span className="text-zinc-600">Secure SSL Sandbox</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default PublicFooter;
