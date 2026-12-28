import type { RegionCode } from "@/lib/regions";

/**
 * The photographs at the top of the service and industry pages, and two on
 * the homepage.
 *
 * All of them are real photographs from free libraries; PHOTO-CREDITS.md
 * says who took each one and where it came from. None shows the firm's own
 * people or clients, so the descriptions say only what is in the picture.
 *
 * To change one, put a picture at least 2000 px wide and 3:2 in
 * public/assets/pages/ and describe it here. No generated images.
 */
export type Photo = {
  src: string;
  alt: string;
  /** What to keep in view when the frame is wider or taller than the picture. */
  focus?: string;
};

const photo = (file: string, alt: string, focus?: string): Photo => ({
  src: `/assets/pages/${file}.webp`,
  alt,
  focus,
});

const PHOTOS: Record<string, Photo> = {
  services: photo("services", "Three people talking at a glass board while two others work at a long table", "30% 60%"),
  "dynamic-solutions-suite": photo("dynamic-solutions-suite", "A team listening to a colleague at a meeting table by the window", "40% 60%"),
  "elite-accounting-solutions": photo("elite-accounting-solutions", "Hands on a calculator between two open laptops", "45% 40%"),
  "spectrum-of-taxes": photo("spectrum-of-taxes", "A man making notes beside an open laptop", "40% 40%"),
  "audit-excellence": photo("audit-excellence", "Two women going over a report together", "50% 35%"),
  "dedicated-offshore-professionals": photo("dedicated-offshore-professionals", "A woman smiling as she works on her laptop", "72% 40%"),
  manufacturing: photo("manufacturing", "A welder in a mask joining sheet metal", "45% 50%"),
  "it-software-tech-services": photo("it-software-tech-services", "Two developers looking at code on their screens", "50% 45%"),
  hospitality: photo("hospitality", "A made-up hotel room with a lamp on the bedside table", "40% 60%"),
  "qsr-restaurants-food-chains": photo("qsr-restaurants-food-chains", "A cook chopping vegetables in a restaurant kitchen", "62% 40%"),
  "e-commerce": photo("e-commerce", "Someone packing an order into a cardboard box", "50% 40%"),
};

/** The homepage's own photos, so it doesn't repeat one from another page. */
export const homePhotos = {
  roles: photo("home-roles", "Someone typing on a laptop, with charts and a calculator on the desk", "45% 60%"),
  security: photo("home-security", "A woman with a laptop outside a locked server room", "68% 50%"),
};

/** The photo for a service or industry page, by its slug. */
export const photoFor = (slug: string): Photo | undefined => PHOTOS[slug];

/** The industries page shows a city from the visitor's side of the border. */
export const cityPhoto = (region?: RegionCode | null): Photo =>
  region === "ca"
    ? photo("industries-ca", "The CN Tower reflected in a glass office tower in Toronto", "62% 45%")
    : photo("industries-us", "Office towers in Lower Manhattan", "50% 75%");
