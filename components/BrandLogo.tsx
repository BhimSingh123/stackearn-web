import React from 'react';
import Image from 'next/image';
import logoImg from '@/public/assets/aistudio/image_5475c754.png';

interface BrandLogoProps {
  variant?: 'header' | 'footer';
}

export default function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  const dimensions =
    variant === 'footer'
      ? 'h-12 w-[176px]'
      : 'h-10 w-[148px] sm:h-11 sm:w-[162px]';

  return (
    <span
      className={`relative block overflow-hidden rounded-md ${dimensions} shrink-0`}
    >
      <Image
        src={logoImg}
        alt="StackEarn IT Solutions"
        fill
        priority={variant === 'header'}
        referrerPolicy="no-referrer"
        className="object-cover object-[50%_82%] mix-blend-lighten"
        sizes={variant === 'footer' ? '176px' : '162px'}
      />
    </span>
  );
}
