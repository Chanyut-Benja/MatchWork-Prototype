import { useState } from 'react';
import { Building2, User } from 'lucide-react';

function getInitials(name) {
  const cleaned = String(name || '').trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export default function EntityAvatar({
  src,
  name = '',
  type = 'person',
  className = 'w-10 h-10',
  textSize = 'text-xs',
  draggable = true,
}) {
  const [hasError, setHasError] = useState(false);

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={name}
        draggable={draggable}
        onError={() => setHasError(true)}
        className={`${className} rounded-md object-cover border border-neutral-200 dark:border-neutral-800 shrink-0 bg-neutral-100 dark:bg-neutral-900`}
      />
    );
  }

  const initials = getInitials(name);
  const Icon = type === 'company' ? Building2 : User;

  return (
    <div
      aria-label={name}
      className={`${className} rounded-md border border-neutral-200 dark:border-neutral-800 shrink-0 bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 flex items-center justify-center font-mono-num font-semibold select-none ${textSize}`}
    >
      {initials ? <span>{initials}</span> : <Icon className="w-4 h-4" />}
    </div>
  );
}
