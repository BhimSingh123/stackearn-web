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
  const isOrange = service.accentVariant === 'cyan';

  return (
    <Link
      href={`/services/${service.slug}`}
      className={`group flex flex-col gap-4 rounded-2xl border border-[#E1EBF7] bg-white p-6 shadow-[0_12px_32px_rgba(0,32,96,0.06)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(18,116,192,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1274C0] border-b-[4px] ${
        isOrange ? 'border-b-[#FF6C00]' : 'border-b-[#1274C0]'
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${
            isOrange
              ? 'bg-[#FFF1E6] text-[#FF6C00]'
              : 'bg-[#EAF3FE] text-[#1274C0]'
          }`}
        >
          <Icon className="h-6 w-6" />
        </span>
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs font-bold tabular-nums ${
            isOrange
              ? 'bg-[#FFF1E6] text-[#FF6C00]'
              : 'bg-[#EAF3FE] text-[#1274C0]'
          }`}
        >
          {service.index}
        </span>
      </div>

      <h3 className="font-display text-lg font-extrabold text-[#002060] transition-colors group-hover:text-[#1274C0]">
        {service.title}
      </h3>

      <p className="text-sm leading-relaxed text-[#4C6285]">{service.summary}</p>

      <div className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-bold text-[#1274C0] transition-colors group-hover:text-[#FF6C00]">
        <span>View Service</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
