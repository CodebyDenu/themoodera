export interface AnnouncementItem {
  text: string;
  cta: string;
  href: string;
}

export const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    text: "The Christmas Era is here. Discover your festive mood.",
    cta: "Shop the Christmas Era",
    href: "/collections/the-christmas-era",
  },
];
