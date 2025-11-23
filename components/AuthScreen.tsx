
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { HeartPulse, ArrowRight, UserPlus, LogIn, MapPin, Phone, User, Calendar, Users } from 'lucide-react';

interface AuthScreenProps {
  onAuthenticate: (profile: UserProfile) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticate }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    age: '',
    gender: 'Prefer not to say',
    location: ''
  });
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic Validation
    if (!formData.name || !formData.contact) {
      setError('Name and Contact number are required.');
      return;
    }

    if (!isLogin) {
      if (!formData.age || !formData.location) {
        setError('Please fill in all fields to sign up.');
        return;
      }
    }

    // Construct profile object
    const profile: UserProfile = {
      name: formData.name,
      contact: formData.contact,
      age: isLogin ? 25 : parseInt(formData.age) || 0, // Default age if login (simulated)
      gender: formData.gender,
      location: isLogin ? 'Unknown' : formData.location
    };

    onAuthenticate(profile);
  };

  return (
    <div className="min-h-screen w-full bg-stone-50 flex flex-col items-center justify-center p-6 font-nunito">
      <div className="w-full max-w-md">
        
        {/* Logo / Branding */}
        <div className="text-center mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="w-20 h-20 bg-emerald-100 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg rotate-3 hover:rotate-0 transition-transform">
            <HeartPulse className="text-emerald-600" size={40} />
          </div>
          <h1 className="text-3xl font-extrabold text-stone-800 tracking-tight">MedLinkAI</h1>
          <p className="text-stone-500 mt-2">Your Virtual Health Companion</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden animate-in zoom-in-95 duration-500">
          
          {/* Toggle Tabs */}
          <div className="flex border-b border-stone-100">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-4 text-sm font-bold transition-colors ${
                isLogin ? 'text-emerald-600 bg-emerald-50/50' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-4 text-sm font-bold transition-colors ${
                !isLogin ? 'text-emerald-600 bg-emerald-50/50' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-4">
            {error && (
              <div className="bg-red-50 text-red-500 text-xs font-bold p-3 rounded-xl mb-2">
                {error}
              </div>
            )}

            {/* Fields */}
            <div className="space-y-4">
              <div className="relative">
                <User className="absolute left-3 top-3.5 text-stone-400" size={18} />
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-stone-800 font-semibold"
                />
              </div>

              <div className="relative">
                <Phone className="absolute left-3 top-3.5 text-stone-400" size={18} />
                <input
                  type="tel"
                  name="contact"
                  placeholder="Contact Number"
                  value={formData.contact}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-stone-800 font-semibold"
                />
              </div>

              {!isLogin && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3.5 text-stone-400" size={18} />
                      <input
                        type="number"
                        name="age"
                        placeholder="Age"
                        value={formData.age}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-stone-800 font-semibold"
                      />
                    </div>
                    <div className="relative">
                      <Users className="absolute left-3 top-3.5 text-stone-400" size={18} />
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-stone-800 font-semibold appearance-none"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Pref. not to say</option>
                      </select>
                    </div>
                  </div>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 text-stone-400" size={18} />
                    <input
                      type="text"
                      name="location"
                      placeholder="City / Location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-stone-800 font-semibold"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 transform active:scale-95 transition-all flex items-center justify-center mt-6"
            >
              <span>{isLogin ? 'Start Journey' : 'Create Account'}</span>
              <ArrowRight size={20} className="ml-2" />
            </button>
          </form>
        </div>

        <p className="text-center text-stone-400 text-xs mt-6">
          By continuing, you agree to our Terms of Service & Privacy Policy.
        </p>
      </div>
    </div>
  );
};
