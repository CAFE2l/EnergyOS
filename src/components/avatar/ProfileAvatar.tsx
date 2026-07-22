import { cn } from '@/lib/utils';

interface ProfileAvatarProps {
  url: string | null;
  username: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-20 h-20 text-2xl',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function ProfileAvatar({
  url,
  username,
  size = 'md',
  className,
}: ProfileAvatarProps) {
  if (url) {
    return (
      <img
        src={url}
        alt={`${username}'s avatar`}
        className={cn(
          'rounded-full object-cover ring-2 ring-gray-800',
          sizeClasses[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white ring-2 ring-gray-800',
        sizeClasses[size],
        className
      )}
    >
      {getInitials(username)}
    </div>
  );
}
