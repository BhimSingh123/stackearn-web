import React from 'react';
import Image from 'next/image';
import logoDarkImg from '@/public/assets/aistudio/image_5475c754.png';
import logoLightImg from '@/public/images/stackearn-logo-light.png';

interface BrandLogoProps {
  variant?: 'header' | 'footer';
  surface?: 'light' | 'dark';
}

export default function BrandLogo({
  variant = 'header',
  surface = 'light',
}: BrandLogoProps) {
  const dimensions =
    variant === 'footer'
      ? 'h-11 w-[196px]'
      : 'h-9 w-[156px] sm:h-10 sm:w-[178px]';

  if (surface === 'dark') {
    return (
      <span
        className={`relative block overflow-hidden rounded-md ${dimensions} shrink-0`}
      >
        <Image
          src={logoDarkImg}
          alt="StackEarn IT Solutions"
          fill
          priority={variant === 'header'}
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_82%] mix-blend-lighten"
          sizes={variant === 'footer' ? '196px' : '178px'}
        />
      </span>
    );
  }

  return (
    <span className={`relative block overflow-hidden ${dimensions} shrink-0`}>
      <Image
        src={logoLightImg}
        alt="StackEarn IT Solutions"
        fill
        priority={variant === 'header'}
        referrerPolicy="no-referrer"
        className="object-contain object-left mix-blend-multiply"
        sizes={variant === 'footer' ? '196px' : '178px'}
      />
    </span>
  );
}
