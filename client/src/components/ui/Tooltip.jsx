/**
 * Modern hover/focus tooltip with optional keyboard shortcut badge.
 */
export default function Tooltip({
  label,
  shortcut,
  side = 'bottom',
  align = 'center',
  children,
  className = '',
}) {
  if (!label) return children;

  const positionClasses = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
  }[side] || 'top-full mt-2';

  const alignClasses = {
    start: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    end: 'right-0',
  }[align] || 'left-1/2 -translate-x-1/2';

  const arrowPosition = {
    top: 'top-full -mt-1 border-t-[#111111] dark:border-t-white border-x-transparent border-b-transparent border-t-4 border-x-4 border-b-0',
    bottom:
      'bottom-full -mb-1 border-b-[#111111] dark:border-b-white border-x-transparent border-t-transparent border-b-4 border-x-4 border-t-0',
  }[side];

  const arrowAlign = {
    start: 'left-3',
    center: 'left-1/2 -translate-x-1/2',
    end: 'right-3',
  }[align];

  return (
    <div className={`relative inline-flex group/tooltip ${className}`}>
      {children}
      <div
        role="tooltip"
        className={`pointer-events-none opacity-0 scale-95 group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 group-focus-within/tooltip:opacity-100 group-focus-within/tooltip:scale-100 transition-all duration-150 ease-out absolute z-50 ${positionClasses} ${alignClasses} whitespace-nowrap px-2.5 py-1.5 rounded-lg bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-[11px] font-medium shadow-lg flex items-center gap-1.5`}
      >
        <span>{label}</span>
        {shortcut && (
          <kbd className="px-1.5 py-0.5 rounded bg-white/15 dark:bg-black/10 font-mono-num text-[10px] leading-none">
            {shortcut}
          </kbd>
        )}
        <span className={`absolute w-0 h-0 ${arrowPosition} ${arrowAlign}`} aria-hidden="true" />
      </div>
    </div>
  );
}
