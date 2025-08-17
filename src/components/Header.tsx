
import React, { useState } from 'react';
import { Search, Users, Menu, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import NotificationPanel from '@/components/NotificationPanel';

interface HeaderProps {
  userRole: 'citizen' | 'responder';
  onRoleChange: (role: 'citizen' | 'responder') => void;
}

const Header = ({ userRole, onRoleChange }: HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    window.location.href = '/auth';
  };

  return (
    <header className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50 animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center transform transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                <span className="text-white font-bold text-sm">FW</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900 transition-colors duration-300 hover:text-blue-700">FloodWatch India</h1>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 transition-colors duration-300 group-focus-within:text-blue-500" />
              <Input
                type="text"
                placeholder="Search location, district, or state..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-300 transform hover:scale-[1.02] focus:scale-[1.02]"
              />
            </div>
          </div>

          {/* User Controls */}
          <div className="flex items-center space-x-4">
            {/* Role Toggle */}
            <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1 transition-all duration-300 hover:bg-gray-150">
              <Button
                variant={userRole === 'citizen' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onRoleChange('citizen')}
                className="text-xs px-3 py-1 transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                Citizen
              </Button>
              <Button
                variant={userRole === 'responder' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onRoleChange('responder')}
                className="text-xs px-3 py-1 transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <Users className="w-3 h-3 mr-1 transition-transform duration-300" />
                Responder
              </Button>
            </div>

            {/* Notifications */}
            <NotificationPanel />

            {/* User Info */}
            {user && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 rounded-lg border border-green-200">
                <User className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium truncate max-w-32">
                  {user.email?.split('@')[0]}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSignOut}
                  className="p-1 h-6 w-6 text-green-600 hover:text-red-600 hover:bg-red-50"
                  title="Sign Out"
                >
                  <LogOut className="w-3 h-3" />
                </Button>
              </div>
            )}

            {/* Menu */}
            <Button variant="ghost" size="sm" className="transition-all duration-300 transform hover:scale-110 hover:rotate-180">
              <Menu className="w-5 h-5 transition-transform duration-500" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
