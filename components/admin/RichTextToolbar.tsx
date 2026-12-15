'use client';

import { useRef, useState } from 'react';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  Pencil,
} from 'lucide-react';
import MediaPickerModal from './MediaPickerModal';

interface RichTextToolbarProps {
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  placeholder?: string;
}

export default function RichTextToolbar({
  value,
  onChange,
  rows = 12,
  placeholder = 'Write formatted Markdown content...',
}: RichTextToolbarProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [preview, setPreview] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const insertSnippet = (before: string, after = '', defaultText = '') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${defaultText}${after}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || defaultText;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length
      );
    }, 0);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#DCE7F5] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE7F5] bg-[#F7FAFF] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => insertSnippet('## ', '', 'Section Heading')}
            title="Heading 2"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('### ', '', 'Subheading')}
            title="Heading 3"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('**', '**', 'bold text')}
            title="Bold"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('*', '*', 'italic text')}
            title="Italic"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('\n- ', '', 'List item')}
            title="Bullet List"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              insertSnippet('[', '](https://stackearn.com)', 'Link Label')
            }
            title="Insert Link"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('\n```ts\n', '\n```\n', '// code')}
            title="Code Block"
            className="rounded-md p-1.5 text-[#002060] hover:bg-white hover:text-[#1274C0]"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMediaOpen(true)}
            title="Insert Media"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#1274C0] hover:bg-white"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Image</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreview((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-2.5 py-1 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
        >
          {preview ? (
            <>
              <Pencil className="h-3.5 w-3.5 text-[#1274C0]" />
              <span>Edit</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 text-[#1274C0]" />
              <span>Preview</span>
            </>
          )}
        </button>
      </div>

      {preview ? (
        <div className="min-h-[240px] max-h-[420px] overflow-y-auto whitespace-pre-wrap p-4 text-sm leading-relaxed text-[#002060]">
          {value || 'Nothing to preview yet.'}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y border-0 bg-white p-4 font-mono text-xs leading-relaxed text-[#002060] focus:outline-none"
        />
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => insertSnippet(`\n![Image](${url})\n`, '', '')}
      />
    </div>
  );
}
