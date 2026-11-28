import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import Tooltip from './Tooltip';

export default function ThemeToggle({ className = '', align = 'end' }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'สลับเป็น Light Mode' : 'สลับเป็น Dark Mode';

  return (
    <Tooltip label={label} side="bottom" align={align}>
      <button
        type="button"
        onClick={toggleTheme}
        className={`w-8 h-8 rounded-lg flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-[#111111] dark:hover:text-white hover:bg-white dark:hover:bg-neutral-800 hover:shadow-xs transition-all cursor-pointer ${className}`}
        aria-label={label}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </Tooltip>
  );
}
