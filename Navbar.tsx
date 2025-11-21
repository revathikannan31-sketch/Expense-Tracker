
import React from 'react';
import { HomeIcon, WalletIcon, AcademicCapIcon } from './icons';

type View = 'DASHBOARD' | 'EXPENSES' | 'SCHOOL';

interface NavbarProps {
  currentView: View;
  setView: (view: View) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
      isActive ? 'text-primary' : 'text-slate-500 hover:text-primary'
    }`}
  >
    {icon}
    <span className="text-xs mt-1">{label}</span>
  </button>
);

const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white shadow-[0_-2px_10px_-3px_rgba(0,0,0,0.1)] flex md:hidden z-40">
      <NavItem
        label="Dashboard"
        icon={<HomeIcon className="w-6 h-6" />}
        isActive={currentView === 'DASHBOARD'}
        onClick={() => setView('DASHBOARD')}
      />
      <NavItem
        label="Expenses"
        icon={<WalletIcon className="w-6 h-6" />}
        isActive={currentView === 'EXPENSES'}
        onClick={() => setView('EXPENSES')}
      />
      <NavItem
        label="School"
        icon={<AcademicCapIcon className="w-6 h-6" />}
        isActive={currentView === 'SCHOOL'}
        onClick={() => setView('SCHOOL')}
      />
    </nav>
  );
};

export default Navbar;