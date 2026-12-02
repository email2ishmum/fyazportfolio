import { FileDown, Linkedin, Mail, MessageCircle } from 'lucide-react';
import { PROFILE, triggerResumeDownload } from '../config/profile';

interface FooterProps {
  footerAnchorRef: React.RefObject<HTMLDivElement | null>;
}

export function Footer({ footerAnchorRef }: FooterProps) {
  const handleDownloadResume = () => {
    triggerResumeDownload();
  };

  return (
    <footer
      id="footer-contact"
      aria-label="Contact and closing"
      className="relative z-10 pt-20 sm:pt-28 pb-20 sm:pb-24"
    >
      {/* Target anchor where the S-curve gently terminates */}
      <div
        ref={footerAnchorRef}
        aria-hidden="true"
        className="w-2 h-2 mx-auto mb-10"
      />

      <div className="max-w-[960px] mx-auto px-6 sm:px-8">
        <div className="border-t border-[#D8D3CA] dark:border-[#2B2926] pt-14 sm:pt-16 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D95D39] dark:text-[#E66C47]">
            END OF PATHWAY · CONTACT
          </p>

          <h2 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#181818] dark:text-[#F2EFE9]">
            Let&rsquo;s build something resilient.
          </h2>

          {/* Minimalist Swiss Reach-Out Icon + Label Buttons */}
          <nav
            aria-label="Direct reach-out links"
            className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
          >
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label={`Email ${PROFILE.name} at ${PROFILE.email}`}
              data-testid="footer-email-link"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] bg-[#F7F5F0]/80 dark:bg-[#1E1D1B]/80 text-[#181818] dark:text-[#F2EFE9] text-xs sm:text-[13px] font-medium hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
            >
              <Mail
                className="w-3.5 h-3.5 text-[#5C5852] dark:text-[#A39E95] group-hover:text-[#D95D39] dark:group-hover:text-[#E66C47] transition-colors"
                aria-hidden="true"
              />
              <span>Email</span>
            </a>

            <a
              href={PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Message ${PROFILE.name} on WhatsApp (opens in new tab)`}
              data-testid="footer-whatsapp-link"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] bg-[#F7F5F0]/80 dark:bg-[#1E1D1B]/80 text-[#181818] dark:text-[#F2EFE9] text-xs sm:text-[13px] font-medium hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
            >
              <MessageCircle
                className="w-3.5 h-3.5 text-[#5C5852] dark:text-[#A39E95] group-hover:text-[#D95D39] dark:group-hover:text-[#E66C47] transition-colors"
                aria-hidden="true"
              />
              <span>WhatsApp</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${PROFILE.name} on LinkedIn (opens in new tab)`}
              data-testid="footer-linkedin-link"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D8D3CA] dark:border-[#2B2926] bg-[#F7F5F0]/80 dark:bg-[#1E1D1B]/80 text-[#181818] dark:text-[#F2EFE9] text-xs sm:text-[13px] font-medium hover:border-[#D95D39] dark:hover:border-[#E66C47] hover:text-[#D95D39] dark:hover:text-[#E66C47] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
            >
              <Linkedin
                className="w-3.5 h-3.5 text-[#5C5852] dark:text-[#A39E95] group-hover:text-[#D95D39] dark:group-hover:text-[#E66C47] transition-colors"
                aria-hidden="true"
              />
              <span>LinkedIn</span>
            </a>
          </nav>

          {/* Primary Dynamic Resume PDF Action */}
          <div className="mt-6 flex items-center justify-center">
            <button
              type="button"
              data-testid="download-resume-btn"
              onClick={handleDownloadResume}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181818] dark:bg-[#F2EFE9] text-[#EDE8E0] dark:text-[#141312] text-xs sm:text-[13px] font-medium whitespace-nowrap hover:bg-[#D95D39] dark:hover:bg-[#E66C47] hover:text-[#F7F5F0] dark:hover:text-[#141312] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EDE8E0] dark:focus-visible:ring-offset-[#141312] focus-visible:ring-[#D95D39] dark:focus-visible:ring-[#E66C47]"
            >
              <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Resume PDF</span>
            </button>
          </div>

          <p className="mt-10 text-xs text-[#5C5852]/80 dark:text-[#A39E95]/80">
            © 2026 {PROFILE.name} · {PROFILE.location}
          </p>
        </div>
      </div>
    </footer>
  );
}
