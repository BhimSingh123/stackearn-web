import React from 'react';
import { Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';

export const SOCIAL_PROFILES = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/@stackearn',
    icon: Youtube,
    brandColorClass: 'text-[#FF0000]',
    hoverBorderClass: 'hover:border-[#FF0000]/60',
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/stackearn',
    icon: Facebook,
    brandColorClass: 'text-[#1877F2]',
    hoverBorderClass: 'hover:border-[#1877F2]/60',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/stackearn/',
    icon: Instagram,
    brandColorClass: 'text-[#E4405F]',
    hoverBorderClass: 'hover:border-[#E4405F]/60',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/stackearn/',
    icon: Linkedin,
    brandColorClass: 'text-[#0A66C2]',
    hoverBorderClass: 'hover:border-[#0A66C2]/60',
  },
] as const;

export default function SocialLinks({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const boxClass = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-4 w-4';

  return (
    <div className="flex items-center gap-2.5">
      {SOCIAL_PROFILES.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`StackEarn on ${item.name} (@stackearn)`}
            title={`${item.name} (@stackearn)`}
            className={`flex ${boxClass} items-center justify-center rounded-full border border-[#1B2B43] bg-[#0B1428] transition-all duration-150 hover:-translate-y-0.5 ${item.hoverBorderClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]`}
          >
            <Icon className={`${iconClass} ${item.brandColorClass}`} />
          </a>
        );
      })}
    </div>
  );
}
