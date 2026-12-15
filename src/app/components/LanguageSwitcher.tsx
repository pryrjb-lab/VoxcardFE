import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ variant = 'dark' }) => {
  const { i18n } = useTranslation();

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all duration-200 rounded-full backdrop-blur-md shadow-sm border outline-none ${
            variant === 'dark'
              ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white focus:ring-2 focus:ring-white/30'
              : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700 focus:ring-2 focus:ring-gray-200'
          }`}
          aria-label="Select language"
        >
          <Languages size={18} className={variant === 'dark' ? 'text-blue-300' : 'text-blue-600'} />
          <span>{i18n.language === 'en' ? 'English' : 'العربية'}</span>
          <ChevronDown size={14} className="opacity-70 ml-1" />
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-40 rounded-xl bg-white border border-gray-100 shadow-xl p-1 z-50">
        <DropdownMenuItem
          onClick={() => changeLanguage('en')}
          className={`flex items-center justify-between px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors ${
            i18n.language === 'en' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <span>English</span>
          {i18n.language === 'en' && <Check size={16} className="text-blue-600" />}
        </DropdownMenuItem>
        
        <DropdownMenuItem
          onClick={() => changeLanguage('ar')}
          className={`flex items-center justify-between px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors ${
            i18n.language === 'ar' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <span dir="rtl">العربية</span>
          {i18n.language === 'ar' && <Check size={16} className="text-blue-600" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
