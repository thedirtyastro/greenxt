import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useApp } from '../lib/store';
import { LeadForm } from './LeadForm';
import { BrandMark } from './BrandMark';

export const EnquiryDrawer: React.FC = () => {
  const { drawerOpen, drawerSource, drawerConfigPref, closeDrawer } = useApp();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;

    // Focus close button on open
    setTimeout(() => closeBtnRef.current?.focus(), 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }

      // Focus trap inside drawer
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#030806]/75 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto bg-[#F4F7F5]/95 backdrop-blur-2xl p-6 sm:p-8 text-[#0B1912] shadow-2xl border-l border-white/40"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#0B1912]/10 pb-4">
              <div className="space-y-2.5">
                <BrandMark variant="light" size="sm" />
                <div>
                  <h2 id="enquiry-drawer-title" className="font-display text-2xl font-bold tracking-tight">
                    Free solar consultation
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#4A6054]">
                    Site-specific kW sizing &amp; subsidy estimate from our Tamil Nadu engineers.
                  </p>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close consultation drawer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#0B1912]/15 bg-white/70 text-[#0B1912] hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex-1">
              <LeadForm
                sourceLabel={`drawer_${drawerSource}`}
                initialConfigPref={drawerConfigPref}
                theme="light"
                compactHeader
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
