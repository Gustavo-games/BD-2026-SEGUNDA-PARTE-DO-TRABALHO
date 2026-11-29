import type { ButtonHTMLAttributes } from 'react';
export function Button({
  className = '',
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'outline' | 'ghost' }) {
  const style =
    variant === 'primary' ? 'btn' : variant === 'outline' ? 'outline-btn' : 'sub px-3 py-3';
  return <button className={`${style} ${className}`} {...props} />;
}
