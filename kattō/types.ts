

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  SHOP = 'SHOP',
  MISSIONS = 'MISSIONS',
  GAMEOVER = 'GAMEOVER',
  SETTINGS = 'SETTINGS'
}

export type SkinRarity = 'COMMON' | 'RARE' | 'LEGENDARY' | 'MYTHIC';

export type SkinEyeType = 'NORMAL' | 'KAWAII' | 'ANGRY' | 'CYBORG' | 'SUNGLASSES' | 'HOLLOW' | 'HAPPY';
export type SkinEffectType = 'NONE' | 'SPARKLE' | 'GLITCH' | 'NEON' | 'GHOST' | 'FIRE' | 'SNOW' | 'GALAXY' | 'SMOKE' | 'MAGIC' | 'VOID' | 'NATURE' | 'WATER' | 'PETAL' | 'BUBBLE' | 'HEART';

export type Currency = 'stars' | 'crystals';

export interface Skin {
  id: string;
  name: string;
  color: string; // Main Body Color
  secondaryColor?: string; // For details like belly/paws
  eyeColor: string; // Eye Color
  cost: number;
  currency: Currency;
  glowColor: string; // For trails/effects
  description: string;
  eyeType: SkinEyeType;
  effectType: SkinEffectType;
  rarity: SkinRarity;
}

export interface PlayerState {
  stars: number;
  crystals: number; // Premium currency
  highScore: number;
  ownedSkins: string[];
  equippedSkin: string;
  premiumEndTime: number; // Timestamp for when premium expires
}

export type Language = 'en' | 'ru' | 'zh';

export enum GameTheme {
  CITY = 'CITY',
  FOREST = 'FOREST', 
  CANDY = 'CANDY',   
  SPACE = 'SPACE',   
  UNDERWATER = 'UNDERWATER' 
}

export type GameZone = 'BEIJING' | 'TOKYO' | 'NEW_YORK' | 'MOSCOW' | 'LONDON' | 'PARIS' | 'RIO' | 'CAIRO' | 'LUMERION' | 'CELESTIAL';

export type Season = 'SUMMER' | 'AUTUMN' | 'WINTER' | 'SPRING';

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  language: Language;
  season: Season;
}

export interface Mission {
  id: number;
  description: string;
  reward: number;
  completed: boolean;
}

export interface LocationChallenge {
  title: string;
  description: string;
  mapUrl?: string;
  sourceUrl?: string;
}

export enum ObstacleType {
  CHIMNEY = 'CHIMNEY',
  ANTENNA = 'ANTENNA',
  AC_UNIT = 'AC_UNIT',
  NEON_SIGN = 'NEON_SIGN',
  VENT = 'VENT',
  DRONE = 'DRONE',
  BIRD = 'BIRD',
  SPIKE = 'SPIKE',
  SATELLITE = 'SATELLITE',
  TRAFFIC_CONE = 'TRAFFIC_CONE',
  BILLBOARD = 'BILLBOARD',
  GARGOYLE = 'GARGOYLE',
  MACAW = 'MACAW',
  LANTERN = 'LANTERN',
  WIRE = 'WIRE',
  SCORPION = 'SCORPION',
  SANDSTORM = 'SANDSTORM',
  CRESCENT_LANTERN = 'CRESCENT_LANTERN',
  LEAF_SPIRIT = 'LEAF_SPIRIT',
  SPORE = 'SPORE',
  LIGHT_VINE = 'LIGHT_VINE',
  GOLDEN_GUARDIAN = 'GOLDEN_GUARDIAN',
  CELESTIAL_RING = 'CELESTIAL_RING',
  LIGHT_ARROW = 'LIGHT_ARROW',
  BOSS_PROJECTILE = 'BOSS_PROJECTILE',
  LASER = 'LASER'
}

export interface Boss {
  active: boolean;
  type: 'OWL' | 'MECHA' | 'VOID';
  health: number;
  maxHealth: number;
  phase: number;
  attackTimer: number;
  x: number;
  y: number;
  width: number;
  height: number;
}