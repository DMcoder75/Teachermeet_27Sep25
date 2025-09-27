import React from 'react';
import { useUserProfile } from '../contexts/UserProfileContext';
import { 
  Search, 
  Home, 
  Users, 
  Briefcase, 
  BookOpen, 
  MessageCircle,
  ChevronDown,
  UserCircle2,
  LogOut
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function AppHeader({ 
  user, 
  onNavigateToHome, 
  onNavigateToConnects, 
  onNavigateToOpenings, 
  onNavigateToClasses, 
  onNavigateToMessaging, 
  onNavigateToProfile,
  onLogout,
  currentPage = 'home' 
}) {
  const { getUserAvatar, getUserInitials } = useUserProfile();

  const getNavItemClass = (page) => {
    return currentPage === page 
      ? "flex flex-col items-center text-blue-600 font-medium transition-colors"
      : "flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors";
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Left side - Logo and Search */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <img src="/logo.png" alt="Teacher-meet" className="h-8 w-8" />
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                className="pl-10 pr-4 py-2 w-80 bg-gray-100 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Right side - Navigation */}
          <nav className="flex items-center space-x-8">
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                onNavigateToHome && onNavigateToHome();
              }}
              className={getNavItemClass('home')}
            >
              <Home size={20} />
              <span className="text-xs mt-1">Home</span>
            </a>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                onNavigateToConnects && onNavigateToConnects();
              }}
              className={getNavItemClass('connects')}
            >
              <Users size={20} />
              <span className="text-xs mt-1">My Connects</span>
            </a>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                onNavigateToOpenings && onNavigateToOpenings();
              }}
              className={getNavItemClass('openings')}
            >
              <Briefcase size={20} />
              <span className="text-xs mt-1">Openings</span>
            </a>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                onNavigateToClasses && onNavigateToClasses();
              }}
              className={getNavItemClass('classes')}
            >
              <BookOpen size={20} />
              <span className="text-xs mt-1">Come to Class</span>
            </a>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                onNavigateToMessaging && onNavigateToMessaging();
              }}
              className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors relative"
            >
              <MessageCircle size={20} />
              <span className="text-xs mt-1">Messaging</span>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">2</span>
            </a>
            <div className="relative">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex flex-col items-center text-gray-600 hover:text-blue-600 transition-colors">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center overflow-hidden">
                      {getUserAvatar(user?.id) ? (
                        <img 
                          src={getUserAvatar(user?.id)} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-xs font-medium">
                          {getUserInitials(user?.id) || 'JM'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center">
                      <span className="text-xs mt-1">Me</span>
                      <ChevronDown className="h-3 w-3 ml-1" />
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 z-[9999]" sideOffset={5}>
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">James Miller</p>
                    <p className="text-xs text-muted-foreground">{user?.email || 'james.miller@harvard.edu'}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onNavigateToProfile} className="cursor-pointer">
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    <span>View Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onNavigateToProfile} className="cursor-pointer">
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    <span>Edit Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="cursor-pointer text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
