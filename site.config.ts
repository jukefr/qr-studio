/**
 * Everything this site needs to describe itself lives here. Edit this file
 * first when you rename the site or move it to a new domain.
 */
export const site = {
  name: 'QR Studio',
  domain: 'https://qr.juke.fr',
  tagline: 'Free QR codes made in your browser.',
  description:
    'Make a QR code for a link, Wi-Fi, a contact card, email, SMS, a map or a calendar event. Style it, add a logo, download PNG or SVG. Nothing is uploaded.',
  author: 'QR Studio',
  email: 'code@juke.fr',
  locale: 'en',

  /**
   * "light" or "dark". Overprint defaults to crisp cotton-white stock ("light").
   */
  theme: 'light' as 'dark' | 'light',

  nav: [
    { href: '/', label: 'Home' },
    { href: '/guides', label: 'Guides' },
    { href: '/faq', label: 'FAQ' },
    { href: '/about', label: 'About' },
  ],

  footer: {
    product: [
      { href: '/', label: 'Home' },
      { href: '/guides', label: 'Guides' },
      { href: '/faq', label: 'FAQ' },
    ],
    legal: [
      { href: '/privacy', label: 'Privacy' },
      { href: '/terms', label: 'Terms' },
      { href: '/contact', label: 'Contact' },
      { href: '/about', label: 'About' },
    ],
  },

  ads: {
    /**
     * Keep this false until AdSense has approved the site. Slots stay out of
     * the layout entirely while it is false, so the page weight is unaffected.
     */
    enabled: false,
    slots: {
      inline: process.env.NEXT_PUBLIC_ADSENSE_SLOT_INLINE ?? '',
      footer: process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER ?? '',
    },
  },

  analytics: {
    /** Umami or Plausible script URL. Empty disables analytics. */
    scriptSrc: '',
    websiteId: '',
  },

  social: {
    github: 'https://github.com/jukefr/qr-studio',
    kofi: 'https://ko-fi.com/cmoswipe',
  },
};

export type Site = typeof site;
