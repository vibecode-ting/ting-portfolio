/**
 * Media for each experience entry — same order as `experience.items` in constants.ts
 * (shared by all languages). Drop your files into /public/companies/ and fill in the paths.
 * Anything left empty falls back to a clean monogram, so the page never looks broken.
 */
export interface ExperienceMedia {
  logo?: string;      // e.g. './companies/pma-logo.png'
  website?: string;   // e.g. 'https://www.pouchen.com'
  photos?: string[];  // e.g. ['./companies/pma-1.jpg', './companies/pma-2.jpg']
}

export const experienceMedia: ExperienceMedia[] = [
  { logo: '', website: '', photos: [] }, // Pouchen Myanmar Adidas (PMA)
  { logo: '', website: '', photos: [] }, // Freelance AI Agent & Infrastructure
  { logo: '', website: '', photos: [] }, // Sakura, SUZUKI, ISUZU, MMC
  { logo: '', website: '', photos: [] }, // Double Packing MM
];
