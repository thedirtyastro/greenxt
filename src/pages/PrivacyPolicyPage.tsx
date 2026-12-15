import React, { useEffect } from 'react';
import { siteConfig } from '../config/site';
import { useApp } from '../lib/store';

export const PrivacyPolicyPage: React.FC = () => {
  const { navigate } = useApp();

  useEffect(() => {
    document.title = `Privacy Policy | ${siteConfig.companyName}`;
  }, []);

  return (
    <section className="min-h-[85vh] bg-[#F4F7F5] pt-32 pb-20 text-[#0B1912]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="text-xs font-semibold text-[#10B981] hover:underline"
        >
          ← Back to home
        </a>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Privacy Policy</h1>
        <div className="liquid-glass-light rounded-[22px] p-6 sm:p-8 space-y-4 text-sm leading-relaxed text-[#4A6054]">
          <p>
            {siteConfig.companyName} collects your name, mobile number, town/pincode, and site sizing inputs solely to prepare a solar estimate and schedule your requested site assessment across Tamil Nadu.
          </p>
          <p>
            We do not sell or rent your personal contact information to third-party marketing lists. Analytics events record page interactions without personal names, phone numbers, or addresses.
          </p>
          <p>
            To update or delete an enquiry record, email{' '}
            <a href={`mailto:${siteConfig.contact.email}`} className="underline text-[#0B1912]">
              {siteConfig.contact.email}
            </a>{' '}
            or call {siteConfig.contact.phoneDisplay}.
          </p>
          <p className="text-xs text-[#4A6054]/80 pt-2 border-t border-[#0B1912]/10">
            Note: Client legal counsel should review and finalize this policy text prior to public launch.
          </p>
        </div>
      </div>
    </section>
  );
};
