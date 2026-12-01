/**
 * ---------------------------------------------------------------------------
 * CENTRAL IMAGE REGISTRY
 * ---------------------------------------------------------------------------
 * Every photography reference on the site lives here. To swap in real
 * Bandhan Events photography later, replace the files in /public/images
 * (keep the same filenames) or drop new files in and update the entries
 * below — no component changes required.
 *
 * All current images are curated placeholder photography (Unsplash license).
 * TODO: Replace with actual Bandhan Events photography.
 */

export interface SiteImage {
  src: string;
  alt: string;
  /** Intrinsic aspect ratio (w/h) used to reserve space and avoid layout shift. */
  width?: number;
  height?: number;
}

/** One re-encoded width of a source image (see scripts/optimize-images.mjs). */
export interface ImageVariant {
  w: number;
  src: string;
}

/**
 * Entry in the generated manifest. `width`/`height` are the source image's
 * native dimensions; `variants` are the responsive WebP derivatives that
 * actually ship to visitors.
 */
export interface ImageManifestEntry {
  width: number;
  height: number;
  variants: ImageVariant[];
}

export type ImageManifest = Record<string, ImageManifestEntry | undefined>;

/**
 * Declares a photograph. `width`/`height` are the source's native pixels; they
 * reserve the correct space before the file loads, so they decide the rendered
 * aspect ratio. The defaults match the original placeholder photography.
 */
const img = (
  src: string,
  alt: string,
  width = 1600,
  height = 1067
): SiteImage => ({ src, alt, width, height });

export const images = {
  hero: img(
    "/images/wedding-pink-floral-stage.webp",
    "Wedding stage with a pink blossom backdrop, floral arches and a sofa for the couple",
    1200,
    800
  ),

  // Decorator work - fronted by client-supplied photography where possible
  decorStage: img(
    "/images/wedding-floral-stage-loveseat.webp",
    "Floral wedding stage dressed with pink and white blossoms and an ornate loveseat",
    1122,
    1402
  ),
  decorArch: img(
    "/images/wedding-floral-stage-loveseat.webp",
    "Blossom-covered wedding stage with a hanging floral arch",
    1122,
    1402
  ),
  decorFloral: img(
    "/images/decor-pink-floral-tower.webp",
    "Tall pink and white floral installation with trailing greenery",
    1122,
    1402
  ),
  decorTable: img("/images/decor-table.webp", "Wedding table decor with florals and candles"),
  decorSetting: img(
    "/images/banquet-entrance-drape.webp",
    "Draped venue entrance with white and gold curtains and floral arrangements",
    1200,
    675
  ),
  decorCeremony: img("/images/decor-ceremony.webp", "Ceremony aisle and seating dressed for a wedding"),
  decorBouquet: img("/images/decor-bouquet.webp", "Hand-tied bridal bouquet in muted tones"),
  decorOutdoor: img("/images/decor-outdoor.webp", "Open-air venue styled for an evening function"),
  lightAmbience: img("/images/light-1.webp", "Warm lighting and candlelight creating event ambience"),
  flowersAlt: img("/images/flowers-2.webp", "Floral arrangements prepared for event styling"),
  flowersAlt2: img("/images/flowers-3.webp", "Seasonal flowers used in venue decoration"),

  // Couples / weddings
  coupleHands: img("/images/couple-1.webp", "Bride and groom holding hands on their wedding day"),
  coupleWalk: img("/images/couple-2.webp", "Newly-wed couple walking through their venue"),
  coupleEvening: img("/images/couple-3.webp", "Couple at an evening wedding celebration"),
  coupleIndian: img("/images/couple-indian.webp", "Indian couple at their wedding ceremony"),

  // Banquet & catering
  diningFine: img(
    "/images/banquet-luxury-buffet.webp",
    "Buffet counters dressed in black linen along a draped banquet hall",
    1092,
    1440
  ),
  diningHall: img("/images/dining-2.webp", "Banquet dining space arranged for guests"),
  diningTable: img("/images/dining-3.webp", "Celebration table laid with dinner service"),
  chefPlating: img("/images/chef-1.webp", "Chef plating a dish in the event kitchen"),
  banquetHall: img(
    "/images/banquet-golden-theatre-seating.webp",
    "Golden draped banquet hall arranged with theatre seating and a chandelier",
    1122,
    1402
  ),
  banquetSetup: img("/images/banquet-2.webp", "Banquet seating arranged for a family function"),

  // The actual venue in Mulund West (frames from the venue reel)
  venueHall: img(
    "/images/venue-hall.webp",
    "Banquet hall in Mulund West dressed with a floral stage, gold chairs and warm chandelier lighting",
    1080,
    1350
  ),
  venueHallWide: img(
    "/images/venue-hall-wide.webp",
    "Wide view of the banquet hall with its floral stage and rows of gold chairs",
    1200,
    800
  ),
  venueStage: img(
    "/images/venue-stage.webp",
    "Floral stage and loveseat at the banquet venue in Mulund West",
    1080,
    1350
  ),
  venueCatering: img(
    "/images/venue-catering.webp",
    "Chef serving from the buffet at the banquet venue in Mulund West",
    1080,
    1350
  ),

  // Events
  celebrationSparkler: img("/images/celebration-1.webp", "Guests celebrating with sparklers at an event"),
  celebrationDance: img("/images/celebration-2.webp", "Guests dancing at a social celebration"),

  // Corporate
  corporateGala: img("/images/corporate-1.webp", "Corporate event guests at a formal gathering"),
  corporateConference: img("/images/corporate-2.webp", "Conference hall set up for a corporate event"),
  corporateStage: img("/images/corporate-3.webp", "Speaker on stage at a corporate function"),
  corporateLounge: img("/images/corporate-4.webp", "Corporate lounge space styled for networking"),

  // Gifting
  giftBox: img("/images/gift-1.webp", "Wrapped gift box tied with ribbon"),
  giftWrap: img("/images/gift-2.webp", "Elegantly wrapped gifts stacked together"),
  giftTable: img("/images/gift-3.webp", "Curated gifts arranged on a table"),

  // Prayer / prarthana sabha
  candleDiya: img("/images/candle-1.webp", "Candles and diyas at a prayer gathering"),

  // ---------------------------------------------------------------------------
  // GALLERY — real Bandhan Events photography
  // Supplied by the client and re-encoded to WebP in public/images. Unlike the
  // placeholder set above these remain in their native proportions, so the
  // gallery grid can lay them out without cropping the frames.
  // ---------------------------------------------------------------------------
  galleryWeddingFloralStage: img(
    "/images/wedding-floral-stage-loveseat.webp",
    "Floral wedding stage dressed with pink and white blossoms, an ornate loveseat and a hanging floral arch",
    1122,
    1402
  ),
  galleryBanquetEntrance: img(
    "/images/banquet-entrance-drape.webp",
    "Draped venue entrance with white and gold curtains, floral arrangements and welcome signage",
    1200,
    675
  ),
  galleryBirthdayNeonGlow: img(
    "/images/birthday-neon-glow-stage.webp",
    "Birthday stage with neon lighting, balloon clusters and a glowing monogram backdrop",
    1122,
    1402
  ),
  galleryWeddingPinkFloralStage: img(
    "/images/wedding-pink-floral-stage.webp",
    "Wedding stage with a pink blossom backdrop, floral arch and a sofa for the couple",
    1200,
    800
  ),
  galleryCorporateGalaStage: img(
    "/images/corporate-golden-gala-stage.webp",
    "Corporate gala stage with a draped backdrop, screen and rows of guest seating",
    1092,
    1440
  ),
  galleryFloralChandelierBackdrop: img(
    "/images/decor-floral-chandelier-backdrop.webp",
    "Hanging floral chandelier backdrop in pink and white above a stage",
    1122,
    1402
  ),
  galleryBirthdayRoseGoldStage: img(
    "/images/birthday-rose-gold-stage.webp",
    "Rose-gold birthday stage with a balloon arch and illuminated milestone numerals",
    1122,
    1402
  ),
  galleryBanquetRoundTables: img(
    "/images/banquet-golden-round-tables.webp",
    "Golden draped banquet hall set with round tables, dressed chairs and a buffet line",
    1092,
    1440
  ),
  galleryBirthdayPinkFloralStage: img(
    "/images/birthday-pink-floral-stage.webp",
    "Pink floral birthday stage with a balloon arch and a personalised backdrop",
    1122,
    1402
  ),
  galleryBlossomStageBackdrop: img(
    "/images/decor-blossom-stage-backdrop.webp",
    "Stage backdrop of cascading white blossoms above an upholstered loveseat",
    1200,
    771
  ),
  galleryBanquetLuxuryBuffet: img(
    "/images/banquet-luxury-buffet.webp",
    "Buffet counters dressed in black linen along a draped hall with floral centrepieces",
    1092,
    1440
  ),
  galleryBirthdayNeonGlowCrazy: img(
    "/images/birthday-neon-glow-crazy.webp",
    "Neon birthday backdrop with glowing lettering, hearts and pastel balloon décor",
    1122,
    1402
  ),
  galleryBanquetTheatreSeating: img(
    "/images/banquet-golden-theatre-seating.webp",
    "Golden draped banquet hall arranged with theatre-style seating and a crystal chandelier",
    1122,
    1402
  ),
  galleryFloralTower: img(
    "/images/decor-pink-floral-tower.webp",
    "Tall pink and white floral tower installation with trailing greenery",
    1122,
    1402
  ),
  galleryBirthdayRoseGoldWelcome: img(
    "/images/birthday-rose-gold-welcome.webp",
    "Rose-gold balloon welcome display with a printed birthday board and drapes",
    1086,
    1448
  ),
  galleryGrandDrapedHall: img(
    "/images/corporate-grand-draped-hall.webp",
    "Large draped event hall with warm uplighting and rows of seating",
    1092,
    1440
  ),
  galleryBanquetAisleSeating: img(
    "/images/banquet-carpet-aisle-seating.webp",
    "Carpeted banquet aisle with draped chairs leading towards the stage",
    1200,
    675
  ),
  galleryBirthdayPinkWelcomeBoard: img(
    "/images/birthday-pink-welcome-board.webp",
    "Pink themed birthday welcome board with balloons, streamers and a gift display",
    1122,
    1402
  ),
  galleryCeremonyWhiteChairs: img(
    "/images/ceremony-white-chair-setup.webp",
    "Rows of white-covered chairs arranged for a ceremony",
    1122,
    1402
  ),
} as const;

/**
 * Fallback for any image that may be missing — used by <SmartImage /> to
 * avoid broken-image icons during development.
 */
export const imageFallback = "/images/hero.webp";
