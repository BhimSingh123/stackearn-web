import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Cloud,
  Code2,
  GitBranch,
  Megaphone,
  PenTool,
  ShoppingBag,
  Smartphone,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import type { ServiceItem } from '@/lib/stackearn-data';

const SERVICE_ICONS: Record<
  ServiceItem['iconName'],
  React.ComponentType<{ className?: string }>
> = {
  Code2,
  Smartphone,
  Terminal,
  GitBranch,
  ShoppingBag,
  PenTool,
  TrendingUp,
  Megaphone,
  Briefcase,
  Cloud,
  Bot,
};

export default function ServiceCard({ service }: { service: ServiceItem }) {
  const Icon = SERVICE_ICONS[service.iconName];

  return (
    <Link
      href={`/services/${service.slug}`}
      className="glass-card group flex flex-col gap-4 rounded-xl p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#00C8F0]/60 hover:shadow-[0_18px_36px_-10px_rgba(0,200,240,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8F0]"
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-white ${
            service.accentVariant === 'cyan'
              ? 'service-tile-cyan'
              : 'service-tile-blue'
          }`}
        >
          <Icon className="h-6 w-6" />
        </span>
        <span className="font-mono text-xs font-semibold text-[#AAB8CC]/75">
          {service.index}
        </span>
      </div>

      <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-[#00C8F0]">
        {service.title}
      </h3>

      <p className="text-sm leading-relaxed text-[#AAB8CC]">{service.summary}</p>

      <div className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-semibold text-[#00C8F0] transition-colors group-hover:text-white">
        <span>View Service</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
