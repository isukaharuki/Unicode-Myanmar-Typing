import React from 'react';
import { Flower2, Moon, Sparkles, Star, Flame, Leaf } from 'lucide-react';
import type { AvatarId } from '@shared/types';

export const AVATAR_OPTIONS: { id: AvatarId; bg: string; color: string }[] = [
  { id: 'lotus', bg: 'rgba(182, 146, 224, 0.24)', color: '#9D7BE0' },
  { id: 'crescent', bg: 'rgba(244, 208, 139, 0.24)', color: '#D4A154' },
  { id: 'lantern', bg: 'rgba(238, 168, 146, 0.24)', color: '#D9856A' },
  { id: 'blossom', bg: 'rgba(236, 168, 198, 0.24)', color: '#CC7199' },
  { id: 'star', bg: 'rgba(146, 178, 236, 0.24)', color: '#6E8FD6' },
  { id: 'bamboo', bg: 'rgba(128, 204, 182, 0.24)', color: '#4E9E8B' }
];

interface AvatarBadgeProps {
  avatarId: AvatarId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatarId,
  size = 'md',
  className = ''
}) => {
  const meta = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];
  const dims =
    size === 'sm'
      ? 'h-7 w-7'
      : size === 'lg'
        ? 'h-14 w-14'
        : 'h-10 w-10';
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 28 : 20;

  const renderIcon = () => {
    switch (avatarId) {
      case 'crescent':
        return <Moon size={iconSize} style={{ color: meta.color }} />;
      case 'lantern':
        return <Flame size={iconSize} style={{ color: meta.color }} />;
      case 'blossom':
        return <Sparkles size={iconSize} style={{ color: meta.color }} />;
      case 'star':
        return <Star size={iconSize} style={{ color: meta.color }} />;
      case 'bamboo':
        return <Leaf size={iconSize} style={{ color: meta.color }} />;
      case 'lotus':
      default:
        return <Flower2 size={iconSize} style={{ color: meta.color }} />;
    }
  };

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl border border-border/60 ${dims} ${className}`}
      style={{ backgroundColor: meta.bg }}
    >
      {renderIcon()}
    </div>
  );
};

export const LotusEmblem: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = ''
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <circle cx="18" cy="18" r="16" fill="var(--accent-lotus-soft)" />
    <path
      d="M18 7C21 12 22 17 18 23C14 17 15 12 18 7Z"
      fill="var(--accent-lotus)"
      opacity="0.92"
    />
    <path
      d="M18 23C13.5 22 10 17.5 10.5 12.5C14 14 16.5 18 18 23Z"
      fill="var(--accent-lotus)"
      opacity="0.68"
    />
    <path
      d="M18 23C22.5 22 26 17.5 25.5 12.5C22 14 19.5 18 18 23Z"
      fill="var(--accent-lotus)"
      opacity="0.68"
    />
    <path
      d="M18 24.5C12.5 25 8.5 22 7 18.5C11 18.5 15 20.5 18 24.5Z"
      fill="var(--accent-sage)"
      opacity="0.72"
    />
    <path
      d="M18 24.5C23.5 25 27.5 22 29 18.5C25 18.5 21 20.5 18 24.5Z"
      fill="var(--accent-sage)"
      opacity="0.72"
    />
    <circle cx="18" cy="24" r="2.2" fill="var(--accent-gold)" />
  </svg>
);
