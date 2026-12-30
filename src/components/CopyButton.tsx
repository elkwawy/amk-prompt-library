import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn, copyText } from '../lib/utils';

interface CopyButtonProps {
  text: string | (() => string);
  label?: string;
  copiedLabel?: string;
  iconOnly?: boolean;
  className?: string;
  title?: string;
  onCopied?: () => void;
}

export function CopyButton({
  text,
  label = 'نسخ',
  copiedLabel = 'اتنسخ',
  iconOnly = false,
  className,
  title,
  onCopied,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const value = typeof text === 'function' ? text() : text;
    const ok = await copyText(value);
    if (!ok) return;
    setCopied(true);
    onCopied?.();
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={title ?? label}
        aria-label={title ?? label}
        className={cn(
          'icon-btn',
          copied && 'border-emerald-400/60 text-emerald-500 dark:text-emerald-400',
          className,
        )}
      >
        <motion.span
          key={copied ? 'check' : 'copy'}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className="grid place-items-center"
        >
          {copied ? <Check size={16} strokeWidth={2.5} /> : <Copy size={16} />}
        </motion.span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn('btn btn-ghost', copied && 'border-emerald-400/60', className)}
    >
      <motion.span
        key={copied ? 'check' : 'copy'}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 20 }}
        className="grid place-items-center"
      >
        {copied ? <Check size={16} strokeWidth={2.5} /> : <Copy size={16} />}
      </motion.span>
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
