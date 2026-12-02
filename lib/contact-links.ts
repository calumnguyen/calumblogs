export interface ContactLink {
  label: string;
  handle: string;
  note: string;
  href: string;
}

export const CONTACT_LINKS: ContactLink[] = [
  {
    label: 'Email',
    handle: 'calumengee@gmail.com',
    note: 'Direct inbox.',
    href: 'mailto:calumengee@gmail.com',
  },
  {
    label: 'LinkedIn',
    handle: '@calum-nguyen',
    note: 'Work & background.',
    href: 'https://www.linkedin.com/in/calum-nguyen/',
  },
  {
    label: 'GitHub',
    handle: 'calumnguyen',
    note: 'Code & side projects.',
    href: 'https://github.com/calumnguyen',
  },
];
