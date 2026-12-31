export type GameSourceType = "original" | "cracked" | "both";
export type FreeGamePlatform = "PC" | "Mobile" | "PC & Mobile";
export type FreeGameCollection =
  | "featured"
  | "side"
  | "top-sellers"
  | "best-value"
  | "most-wished"
  | "free-mobile"
  | "trending-mobile";

export interface FreeGameItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  genre: string;
  platform: FreeGamePlatform;
  collection: FreeGameCollection;
  badge: string;
  discountBadge: string;
  rating: string;
  reviews: string;
  price: string;
  originalPrice: string;
  editorsPick: boolean;
  size: string;
  version: string;
  developer: string;
  image: string;
  summary: string;
  description: string[];
  features: string[];
  requirements: {
    os: string;
    processor: string;
    ram: string;
    storage: string;
  };
  sourceType: GameSourceType;
  disclaimerNote: string;
  originalDownloadUrl: string;
  crackDownloadUrl: string;
}

export type FreeGameDetail = FreeGameItem;

type GameSeed = Pick<
  FreeGameItem,
  | "id"
  | "slug"
  | "title"
  | "subtitle"
  | "category"
  | "genre"
  | "platform"
  | "collection"
  | "badge"
  | "image"
> &
  Partial<FreeGameItem>;

function createGame(seed: GameSeed): FreeGameItem {
  return {
    discountBadge: "",
    rating: "Not rated",
    reviews: "No reviews yet",
    price: "FREE",
    originalPrice: "",
    editorsPick: false,
    size: "Not provided",
    version: "Not provided",
    developer: "Not provided",
    summary: `Publisher details for ${seed.title} have not been added yet.`,
    description: [
      `This catalog entry for ${seed.title} does not yet include verified publisher information.`,
      "Check the publisher's official listing for current availability, updates, and supported devices.",
    ],
    features: [
      "Gameplay details have not been provided",
      "Check the publisher's listing for supported platforms",
      "Availability and updates may vary",
    ],
    requirements: {
      os: "See the publisher's current requirements",
      processor: "See the publisher's current requirements",
      ram: "See the publisher's current requirements",
      storage: "See the publisher's current requirements",
    },
    sourceType: "original",
    disclaimerNote:
      "No download source has been verified for this listing yet. Use the publisher's official store and verify the source before downloading.",
    originalDownloadUrl: "",
    crackDownloadUrl: "",
    ...seed,
  };
}

export const FREE_GAMES: FreeGameItem[] = [
  createGame({
    id: "heroes-of-the-realm",
    slug: "heroes-of-the-realm",
    title: "Heroes of the Realm",
    subtitle: "Premium roleplaying game",
    category: "Action • RPG",
    genre: "Action RPG",
    platform: "PC & Mobile",
    collection: "featured",
    badge: "HOT PICK",
    image: "/freegames/heroes-of-the-realm.jpg",
    rating: "4.6",
    reviews: "168 reviews",
    size: "2.4 GB",
    version: "v2.4.1",
    developer: "RealmForge Studios",
    summary:
      "An epic fantasy roleplaying game featuring real-time tactical combat, guild raids, and cross-platform progression.",
    description: [
      "Heroes of the Realm puts you in command of a customizable squad of legendary warriors, mages, and archers. Explore sprawling dungeons, conquer seasonal bosses, and compete in ranked arena battles.",
      "This release includes high-resolution textures, smoother frame pacing on mid-range hardware, and full controller support on desktop.",
    ],
    features: [
      "Real-time co-op raids with up to 8 players",
      "Over 60 unlockable heroes with unique skill trees",
      "Cross-save between Windows PC and Android",
      "Regular seasonal events and free balance updates",
    ],
    requirements: {
      os: "Windows 10/11 (64-bit) or Android 10+",
      processor: "Intel Core i3-8100 / Snapdragon 730G",
      ram: "8 GB RAM (4 GB Mobile)",
      storage: "4 GB available space",
    },
    sourceType: "both",
    disclaimerNote:
      "Use the official publisher source when available. Any third-party or modified copy is not verified or endorsed; verify files carefully before use.",
    originalDownloadUrl: "https://store.steampowered.com",
    crackDownloadUrl: "",
  }),
  createGame({
    id: "apex-legends-mobile",
    slug: "apex-legends-mobile",
    title: "Apex Legends Mobile",
    subtitle: "Action • Shooter",
    category: "Action • Shooter",
    genre: "Action Shooter",
    platform: "Mobile",
    collection: "side",
    badge: "NEW",
    image: "/freegames/apex-legends-mobile.jpg",
    rating: "4.5",
    reviews: "312 reviews",
    size: "3.1 GB",
    version: "v1.4.2",
    developer: "Respawn / EA",
    summary:
      "Fast-paced tactical squad battle royale redesigned with streamlined touch controls and mobile-exclusive maps.",
    description: [
      "Drop into World's Edge and Kings Canyon with squads of three. Master each Legend's tactical and ultimate abilities to outplay rival teams in shrinking ring zones.",
      "Optimized with selectable 60 FPS and HDR presets for modern smartphones.",
    ],
    features: [
      "Iconic Legends with unique tactical abilities",
      "60 FPS performance mode & customizable HUD",
      "Ranked Battle Royale and fast Team Deathmatch",
    ],
    requirements: {
      os: "Android 9.0+ / iOS 13+",
      processor: "Snapdragon 660 or equivalent",
      ram: "4 GB RAM",
      storage: "4.5 GB available space",
    },
    sourceType: "original",
    disclaimerNote:
      "This listing is marked as a pure original source. Confirm current availability directly with the publisher or official store.",
    originalDownloadUrl: "https://play.google.com/store",
  }),
  createGame({
    id: "cyber-vengeance",
    slug: "cyber-vengeance",
    title: "Cyber Vengeance",
    subtitle: "Sci-Fi • Action",
    category: "Sci-Fi • Action",
    genre: "Sci-Fi Action",
    platform: "PC",
    collection: "side",
    badge: "FREE",
    image: "/freegames/cyber-vengeance.jpg",
  }),
  createGame({
    id: "shadow-hunter",
    slug: "shadow-hunter",
    title: "Shadow Hunter",
    subtitle: "Stealth • RPG",
    category: "Stealth • RPG",
    genre: "Stealth RPG",
    platform: "PC",
    collection: "side",
    badge: "TOP",
    image: "/freegames/shadow-hunter.png",
  }),
  createGame({
    id: "racing-reels",
    slug: "racing-reels",
    title: "Racing Reels",
    subtitle: "Arcade • Racing",
    category: "Arcade • Racing",
    genre: "Arcade Racing",
    platform: "PC",
    collection: "side",
    badge: "NEW",
    image: "/freegames/racing-reels.jpg",
  }),
  createGame({
    id: "fantasy-quest-rpg",
    slug: "fantasy-quest-rpg",
    title: "Fantasy Quest RPG",
    subtitle: "Adventure • RPG",
    category: "Adventure • RPG",
    genre: "Adventure RPG",
    platform: "PC",
    collection: "side",
    badge: "HOT",
    image: "/freegames/fantasy-quest-rpg.jpg",
  }),
  createGame({
    id: "brawl-stars-pro",
    slug: "brawl-stars-pro",
    title: "Brawl Stars Pro",
    subtitle: "Arena • Multiplayer",
    category: "Arena • Multiplayer",
    genre: "Arena Multiplayer",
    platform: "Mobile",
    collection: "side",
    badge: "PRO",
    image: "/freegames/brawl-stars-pro.webp",
  }),
  createGame({
    id: "cyberpunk-2077-phantom-liberty",
    slug: "cyberpunk-2077-phantom-liberty",
    title: "Cyberpunk 2077: Phantom Liberty",
    subtitle: "PC Game • RPG",
    category: "PC Game • RPG",
    genre: "Open World RPG",
    platform: "PC",
    collection: "top-sellers",
    badge: "POPULAR",
    discountBadge: "-50%",
    price: "FREE",
    originalPrice: "৳2400.00",
    image: "/freegames/cyberpunk-2077.jpg",
  }),
  createGame({
    id: "resident-evil-2",
    slug: "resident-evil-2",
    title: "RESIDENT EVIL 2",
    subtitle: "PC Game • Survival",
    category: "PC Game • Survival",
    genre: "Survival Horror",
    platform: "PC",
    collection: "top-sellers",
    badge: "POPULAR",
    discountBadge: "-50%",
    price: "৳450.00",
    originalPrice: "৳900.00",
    image: "/freegames/resident-evil-2.avif",
  }),
  createGame({
    id: "grand-theft-auto-v",
    slug: "grand-theft-auto-v",
    title: "Grand Theft Auto V",
    subtitle: "PC Game • Open World",
    category: "PC Game • Open World",
    genre: "Open World Action",
    platform: "PC",
    collection: "top-sellers",
    badge: "POPULAR",
    discountBadge: "-50%",
    price: "৳1200.00",
    originalPrice: "৳2400.00",
    image: "/freegames/gta-v.jpg",
  }),
  createGame({
    id: "god-of-war",
    slug: "god-of-war",
    title: "God of War",
    subtitle: "PC / Console Game",
    category: "PC / Console Game",
    genre: "Action Adventure",
    platform: "PC",
    collection: "best-value",
    badge: "DEAL",
    discountBadge: "-10%",
    price: "৳720.00",
    originalPrice: "৳800.00",
    image: "/freegames/god-of-war.jpg",
  }),
  createGame({
    id: "god-of-war-ragnarok",
    slug: "god-of-war-ragnarok",
    title: "God of War: Ragnarok",
    subtitle: "PC / Console Game",
    category: "PC / Console Game",
    genre: "Action Adventure",
    platform: "PC",
    collection: "best-value",
    badge: "EDITOR'S PICK",
    discountBadge: "-10%",
    price: "৳810.00",
    originalPrice: "৳900.00",
    editorsPick: true,
    image: "/freegames/god-of-war-ragnarok.webp",
  }),
  createGame({
    id: "elden-ring-shadow-of-the-erdtree",
    slug: "elden-ring-shadow-of-the-erdtree",
    title: "Elden Ring: Shadow of the Erdtree",
    subtitle: "PC Game • Action RPG",
    category: "PC Game • Action RPG",
    genre: "Action RPG",
    platform: "PC",
    collection: "most-wished",
    badge: "WISHLISTED",
    discountBadge: "-50%",
    price: "৳1000.00",
    originalPrice: "৳2000.00",
    image: "/freegames/elden-ring.jpg",
  }),
  createGame({
    id: "red-dead-redemption-2",
    slug: "red-dead-redemption-2",
    title: "Red Dead Redemption 2",
    subtitle: "PC Game • Adventure",
    category: "PC Game • Adventure",
    genre: "Open World Adventure",
    platform: "PC",
    collection: "most-wished",
    badge: "WISHLISTED",
    discountBadge: "-50%",
    price: "৳450.00",
    originalPrice: "৳900.00",
    image: "/freegames/rdr2.avif",
  }),
  createGame({
    id: "black-myth-wukong",
    slug: "black-myth-wukong",
    title: "Black Myth: Wukong",
    subtitle: "PC Game • Action",
    category: "PC Game • Action",
    genre: "Action RPG",
    platform: "PC",
    collection: "most-wished",
    badge: "EDITOR'S PICK",
    discountBadge: "-20%",
    price: "৳1600.00",
    originalPrice: "৳2000.00",
    editorsPick: true,
    image: "/freegames/black-myth-wukong.avif",
  }),
  createGame({
    id: "tnees-a-lot",
    slug: "tnees-a-lot",
    title: "Tnees A Lot",
    subtitle: "Action • Shooter",
    category: "ACTION",
    genre: "Action Shooter",
    platform: "Mobile",
    collection: "free-mobile",
    badge: "NEW",
    rating: "4.0",
    image: "/freegames/tnees-a-lot.jpg",
  }),
  createGame({
    id: "story-pet-paradise",
    slug: "story-pet-paradise",
    title: "Story Pet Paradise",
    subtitle: "Casual • Pet Care",
    category: "CASUAL",
    genre: "Casual Pet Care",
    platform: "Mobile",
    collection: "free-mobile",
    badge: "HOT",
    rating: "4.6",
    image: "/freegames/story-pet-paradise.png",
  }),
  createGame({
    id: "sling-king",
    slug: "sling-king",
    title: "Sling King",
    subtitle: "Fun • Arcade",
    category: "FUN",
    genre: "Fun Arcade",
    platform: "Mobile",
    collection: "free-mobile",
    badge: "NEW",
    rating: "4.0",
    image: "/freegames/sling-king.jpg",
  }),
  createGame({
    id: "temple-shadow-ninjas",
    slug: "temple-shadow-ninjas",
    title: "Temple: Shadow Ninjas",
    subtitle: "Action • Stealth",
    category: "ACTION",
    genre: "Action Stealth",
    platform: "Mobile",
    collection: "free-mobile",
    badge: "TOP",
    rating: "4.3",
    image: "/freegames/temple-shadow-ninjas.jpg",
  }),
  createGame({
    id: "myths-battle",
    slug: "myths-battle",
    title: "Myths Battle",
    subtitle: "Strategy • Arena",
    category: "STRATEGY",
    genre: "Strategy Arena",
    platform: "Mobile",
    collection: "free-mobile",
    badge: "PRO",
    rating: "4.0",
    image: "/freegames/myths-battle.jpg",
  }),
  createGame({
    id: "2d-endless-runner",
    slug: "2d-endless-runner",
    title: "2D Endless Runner",
    subtitle: "Fun • Arcade",
    category: "FUN",
    genre: "Fun Arcade",
    platform: "Mobile",
    collection: "trending-mobile",
    badge: "NEW",
    rating: "4.0",
    image: "/freegames/2d-endless-runner.webp",
  }),
  createGame({
    id: "daring-dj-championship",
    slug: "daring-dj-championship",
    title: "Daring DJ Championship",
    subtitle: "Casual • Rhythm",
    category: "CASUAL",
    genre: "Casual Rhythm",
    platform: "Mobile",
    collection: "trending-mobile",
    badge: "HOT",
    rating: "4.6",
    image: "/freegames/daring-dj-championship.jpg",
  }),
  createGame({
    id: "kings-of-battle",
    slug: "kings-of-battle",
    title: "Kings of Battle",
    subtitle: "Strategy • Tactical",
    category: "STRATEGY",
    genre: "Strategy Tactical",
    platform: "Mobile",
    collection: "trending-mobile",
    badge: "TOP",
    rating: "4.2",
    image: "/freegames/kings-of-battle.jpg",
  }),
  createGame({
    id: "sharp-war-king",
    slug: "sharp-war-king",
    title: "Sharp War King",
    subtitle: "Strategy • War",
    category: "STRATEGY",
    genre: "Strategy War",
    platform: "Mobile",
    collection: "trending-mobile",
    badge: "HOT",
    rating: "4.6",
    image: "/freegames/sharp-war-king.jpg",
  }),
  createGame({
    id: "plus-adventure",
    slug: "plus-adventure",
    title: "Plus Adventure",
    subtitle: "Action • Adventure",
    category: "ACTION",
    genre: "Action Adventure",
    platform: "Mobile",
    collection: "trending-mobile",
    badge: "NEW",
    rating: "4.4",
    image: "/freegames/plus-adventure.jpg",
  }),
];

export const FEATURED_GAME = FREE_GAMES.find(
  (game) => game.collection === "featured",
)!;
export const SIDE_GAMES = FREE_GAMES.filter(
  (game) => game.collection === "side",
);
export const FREE_MOBILE_GAMES = FREE_GAMES.filter(
  (game) => game.collection === "free-mobile",
);
export const TRENDING_MOBILE_GAMES = FREE_GAMES.filter(
  (game) => game.collection === "trending-mobile",
);

export type DesktopGameCollection = "top-sellers" | "best-value" | "most-wished";
export const DESKTOP_GAME_COLLECTIONS: Record<DesktopGameCollection, string[]> = {
  "top-sellers": [
    "cyberpunk-2077-phantom-liberty",
    "resident-evil-2",
    "grand-theft-auto-v",
  ],
  "best-value": [
    "resident-evil-2",
    "god-of-war",
    "god-of-war-ragnarok",
  ],
  "most-wished": [
    "elden-ring-shadow-of-the-erdtree",
    "red-dead-redemption-2",
    "black-myth-wukong",
  ],
};

export interface FreeGameGenre {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  iconKey: "action" | "strategy" | "casual" | "sports" | "puzzles" | "sim";
  image: string;
  borderClass: string;
  overlayClass: string;
  iconBadgeClass: string;
  category: string;
}

export const FREE_GAME_GENRES: FreeGameGenre[] = [
  {
    id: "action-combat",
    title: "Action & Combat",
    subtitle: "All Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "action",
    image: "/freegames/genre-action-combat.jpg",
    borderClass: "border-red-500/45 hover:border-red-400/90",
    overlayClass:
      "from-zinc-950/90 via-red-950/45 to-transparent group-hover:via-red-950/30",
    iconBadgeClass: "bg-rose-500/95 text-white",
    category: "ACTION",
  },
  {
    id: "strategy-rpg",
    title: "Strategy & RPG",
    subtitle: "All Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "strategy",
    image: "/freegames/genre-strategy-rpg.webp",
    borderClass: "border-indigo-500/45 hover:border-indigo-400/90",
    overlayClass:
      "from-zinc-950/90 via-indigo-950/45 to-transparent group-hover:via-indigo-950/30",
    iconBadgeClass: "bg-indigo-500/95 text-white",
    category: "STRATEGY",
  },
  {
    id: "casual-arcade",
    title: "Casual & Arcade",
    subtitle: "All Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "casual",
    image: "/freegames/genre-casual-arcade.jpg",
    borderClass: "border-amber-500/45 hover:border-amber-400/90",
    overlayClass:
      "from-zinc-950/90 via-amber-950/40 to-transparent group-hover:via-amber-950/25",
    iconBadgeClass: "bg-amber-500/95 text-zinc-950",
    category: "CASUAL",
  },
  {
    id: "sports-racing",
    title: "Sports & Racing",
    subtitle: "All Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "sports",
    image: "/freegames/genre-sports-racing.jpg",
    borderClass: "border-cyan-500/45 hover:border-cyan-400/90",
    overlayClass:
      "from-zinc-950/90 via-sky-950/40 to-transparent group-hover:via-sky-950/25",
    iconBadgeClass: "bg-sky-500/95 text-white",
    category: "SPORTS",
  },
  {
    id: "puzzles-brain",
    title: "Puzzles & Brain",
    subtitle: "All Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "puzzles",
    image: "/freegames/genre-puzzles-brain.jpg",
    borderClass: "border-teal-500/45 hover:border-teal-400/90",
    overlayClass:
      "from-zinc-950/90 via-teal-950/40 to-transparent group-hover:via-teal-950/25",
    iconBadgeClass: "bg-teal-500/95 text-white",
    category: "PUZZLES",
  },
  {
    id: "sim-tycoon",
    title: "Sim & Tycoon",
    subtitle: "Our Games",
    ctaLabel: "EXPLORE GAMES",
    iconKey: "sim",
    image: "/freegames/genre-sim-tycoon.jpg",
    borderClass: "border-emerald-500/45 hover:border-emerald-400/90",
    overlayClass:
      "from-zinc-950/90 via-emerald-950/40 to-transparent group-hover:via-emerald-950/25",
    iconBadgeClass: "bg-emerald-500/95 text-white",
    category: "SIM",
  },
];

export function getGameBySlug(slug: string): FreeGameItem | undefined {
  return FREE_GAMES.find((game) => game.slug === slug);
}

export function getFreeGameBySlug(slug: string): FreeGameItem | undefined {
  return getGameBySlug(slug);
}

export function getRelatedGames(
  currentSlug: string,
  limit = 3,
): FreeGameItem[] {
  const currentGame = getGameBySlug(currentSlug);
  if (!currentGame || limit <= 0) return [];

  const remaining = FREE_GAMES.filter((game) => game.slug !== currentSlug);
  const score = (game: FreeGameItem) =>
    Number(game.category === currentGame.category) * 4 +
    Number(game.platform === currentGame.platform) * 2 +
    Number(game.genre === currentGame.genre);

  return remaining
    .map((game, index) => ({ game, index, score: score(game) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ game }) => game);
}
