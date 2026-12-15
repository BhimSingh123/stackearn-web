'use client';

import React, { useState } from 'react';
import { Check, Facebook, Link2, Linkedin, Share2 } from 'lucide-react';

export default function ShareArticleButtons({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const url = `${window.location.origin}/blog/${slug}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const articleUrl = encodeURIComponent(`https://stackearn.com/blog/${slug}`);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4C6285]">
        <Share2 className="h-3.5 w-3.5 text-[#1274C0]" />
        <span>Share:</span>
      </span>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 py-1.5 text-xs font-bold text-[#002060] transition-colors hover:border-[#1274C0] hover:bg-[#EFF6FE]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#1274C0]" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 text-[#1274C0]" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      <a
        href={`https://www.linkedin.com/feed/?shareActive=true&text=${encodedTitle}%20${articleUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 py-1.5 text-xs font-bold text-[#4C6285] transition-colors hover:border-[#0A66C2] hover:text-[#002060]"
      >
        <Linkedin className="h-3.5 w-3.5 text-[#0A66C2]" />
        <span>LinkedIn</span>
      </a>

      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${articleUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 py-1.5 text-xs font-bold text-[#4C6285] transition-colors hover:border-[#1877F2] hover:text-[#002060]"
      >
        <Facebook className="h-3.5 w-3.5 text-[#1877F2]" />
        <span>Facebook</span>
      </a>
    </div>
  );
}
