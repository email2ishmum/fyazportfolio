export const PROFILE = {
  name: 'Fyaz Bin Yousuf',
  location: 'Dhaka, Bangladesh',
  email: 'email2ishmum@gmail.com',
  whatsappUrl: 'https://wa.me/8801622612241',
  linkedinUrl: 'https://linkedin.com/in/fyaz-bin-yousuf',
  jolkironDoiUrl: 'https://doi.org/10.13140/RG.2.2.26028.42886',
  baluLakeDoiUrl: 'https://doi.org/10.13140/RG.2.2.24857.17769',
  walkerImageUrl: 'https://assets.fyaz.dpdns.org/videos/walker.webp',
  // Permanent Cloudflare R2 URL — overwrite the same file in R2 to update anytime
  resumePdfUrl: 'https://assets.fyaz.dpdns.org/docs/Fyaz-Bin-Yousuf-Resume.pdf',
  resumeDownloadFilename: 'Fyaz-Bin-Yousuf-Resume.pdf',
} as const;

export interface ResumeDownloadTarget {
  href: string;
  filename: string;
}

/**
 * Appends `?v=<timestamp>` to the configured Cloudflare R2 Resume PDF URL
 * so overwriting the PDF in R2 bypasses browser caching immediately.
 */
export function buildResumeDownloadTarget(
  resumePdfUrl: string = PROFILE.resumePdfUrl,
  timestamp: number = Date.now(),
): ResumeDownloadTarget {
  const separator = resumePdfUrl.includes('?') ? '&' : '?';
  return {
    href: `${resumePdfUrl}${separator}v=${timestamp}`,
    filename: PROFILE.resumeDownloadFilename,
  };
}

/**
 * Triggers a clean, iFrame-safe Resume PDF download/open with a cache-busting query string.
 */
export function triggerResumeDownload(): ResumeDownloadTarget {
  const target = buildResumeDownloadTarget();
  const link = document.createElement('a');
  link.href = target.href;
  link.download = target.filename;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return target;
}
