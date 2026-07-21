import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-lg hover:shadow-xl transition-shadow duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
