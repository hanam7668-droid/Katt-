
import { Skin, SkinEffectType, SkinRarity, GameZone } from "./types";

// Physics - Optimized for INSTANT response
export const GRAVITY = 0.6; // Slightly heavier for snappier feel
export const GRAVITY_FAST = 1.4; // Fast fall when button released
export const JUMP_FORCE = -16.0; // Stronger jump to compensate for gravity
export const JUMP_DELAY_MS = 0; // REMOVED DELAY - Instant response
export const SPEED_INCREMENT = 0.0015; // Increased acceleration for noticeable buildup
export const INITIAL_SPEED = 5.0; // Slower start for "slow to fast" feel
export const ROULETTE_COST = 50; 
export const BOSS_SPAWN_SCORE = 1500; 

// Input Forgiveness
export const COYOTE_TIME = 150; // Increased coyote time for better feel
export const JUMP_BUFFER = 150; // Increased buffer

// Animation Deformations
export const SQUASH_X_JUMP = 0.7;
export const SQUASH_Y_JUMP = 1.3;
export const SQUASH_X_LAND = 1.3;
export const SQUASH_Y_LAND = 0.7;

// ZONE VISUAL CONFIGURATIONS
export const ZONE_CONFIGS: Record<GameZone, { 
    skyColors: [string, string], 
    bgFarColor: string,
    bgMidColor: string,
    bgNearColor: string,
    windowColor: string,
    neonColors: string[] 
}> = {
    BEIJING: {
        skyColors: ['#1a0b2e', '#4b0d0d'], // Dark Blue -> Deep Red
        bgFarColor: '#2d1414',
        bgMidColor: '#5e1b1b',
        bgNearColor: '#8b2323', // Reddish roofs
        windowColor: '#f1c40f', // Warm Gold lights
        neonColors: ['#e74c3c', '#f1c40f']
    },
    TOKYO: {
        skyColors: ['#10002b', '#3c096c'], // Deep Purple -> Neon Indigo
        bgFarColor: '#240046',
        bgMidColor: '#3c005a',
        bgNearColor: '#2d3436', // Dark modern roofs
        windowColor: '#00d2d3', // Cyan/Cool lights
        neonColors: ['#ff0097', '#00d2d3', '#e056fd']
    },
    NEW_YORK: {
        skyColors: ['#0c2461', '#1e3799'], // Corporate Dark Blue
        bgFarColor: '#0a3d62',
        bgMidColor: '#1e5578',
        bgNearColor: '#3c6382', // Concrete/Steel
        windowColor: '#dff9fb', // Office White
        neonColors: ['#f6b93b', '#ffffff']
    },
    MOSCOW: {
        skyColors: ['#2d3436', '#636e72'], // Cold Grey/Blue
        bgFarColor: '#2d3436',
        bgMidColor: '#535c68',
        bgNearColor: '#95a5a6', // Snowy/Concrete
        windowColor: '#fab1a0', // Warm Orange (cozy inside)
        neonColors: ['#74b9ff', '#dfe6e9']
    },
    LONDON: {
        skyColors: ['#1e272e', '#485460'], // Foggy Grey/Blue
        bgFarColor: '#1e272e',
        bgMidColor: '#2f3640',
        bgNearColor: '#353b48', // Dark Brick
        windowColor: '#fbc531', // Gas lamp yellow
        neonColors: ['#e1b12c', '#dcdde1']
    },
    PARIS: {
        skyColors: ['#2c3e50', '#8e44ad'], // Romantic Dark Blue -> Purple
        bgFarColor: '#2c3e50',
        bgMidColor: '#40407a',
        bgNearColor: '#474787', // Slate roofs
        windowColor: '#ffb142', // Warm Sunset light
        neonColors: ['#ff9ff3', '#ffb142']
    },
    RIO: {
        skyColors: ['#004d40', '#f1c40f'], // Dark Green -> Vibrant Yellow Gradient (Night)
        bgFarColor: '#002b20', // Deep Jungle Green
        bgMidColor: '#004d40',
        bgNearColor: '#e67e22', // Warm Favela Brick
        windowColor: '#f39c12', // Bright party lights
        neonColors: ['#2ecc71', '#f1c40f', '#e74c3c'] // Carnival colors
    },
    CAIRO: {
        skyColors: ['#2c0e36', '#f1c40f'], // Deep Purple -> Warm Gold (Desert Night)
        bgFarColor: '#5e4628', // Dark Sand/Brown
        bgMidColor: '#8c6e43', // Sand
        bgNearColor: '#dbb265', // Light Sandstone
        windowColor: '#f39c12', // Warm Fire/Oil Lamp light
        neonColors: ['#f1c40f', '#e67e22'] // Gold/Orange
    },
    LUMERION: {
        skyColors: ['#051e18', '#0f3d32'], // Deep Jungle Night
        bgFarColor: '#001f17',
        bgMidColor: '#0b4032',
        bgNearColor: '#3e2723', // Wood/Root color
        windowColor: '#69f0ae', // Bioluminescent Green
        neonColors: ['#69f0ae', '#18ffff', '#b388ff'] // Magical glow colors
    },
    CELESTIAL: {
        skyColors: ['#f9ca24', '#ffffff'], // Golden Yellow -> White
        bgFarColor: '#f0932b', // Deep Gold
        bgMidColor: '#f6e58d', // Light Gold
        bgNearColor: '#ffffff', // Marble White
        windowColor: '#7ed6df', // Divine Blue Light
        neonColors: ['#f1c40f', '#ffffff'] // Gold
    }
};

// --- SKINS CONFIGURATION ---
export const SKINS: Skin[] = [
  // --- MYTHIC SKINS ---
  { 
    id: 'dina_mythic', 
    name: 'Dina', 
    color: '#d500f9', // Neon Purple
    eyeColor: '#ff4081', // Bright Pink with Flash
    glowColor: '#ff80ab', // Soft Pink Aura
    cost: 1000, 
    currency: 'crystals', 
    description: 'Neon Goddess.', 
    eyeType: 'KAWAII', 
    effectType: 'HEART', 
    rarity: 'MYTHIC' 
  },

  // --- 1. THE LEGENDARY ---
  {
    id: 'christina',
    name: 'Christina',
    color: '#2d3436',
    eyeColor: '#00d2d3',
    glowColor: '#00d2d3',
    cost: 5000,
    currency: 'crystals',
    description: 'The One. Mystic Force.',
    eyeType: 'KAWAII',
    effectType: 'MAGIC',
    rarity: 'LEGENDARY'
  },
  { 
    id: 'd1na', 
    name: 'D1na', 
    color: '#fd79a8', // Soft Pink
    eyeColor: '#ffffff', 
    glowColor: '#ff80ab', 
    cost: 1000, 
    currency: 'crystals', 
    description: 'Pure Love.', 
    eyeType: 'KAWAII', 
    effectType: 'HEART', 
    rarity: 'LEGENDARY' 
  },

  // --- 2. RARE SKINS (Crystals) ---
  { id: 'cyber_cat', name: 'Cyber-X', color: '#000000', eyeColor: '#00ff00', glowColor: '#00ff00', cost: 50, currency: 'crystals', description: 'Future tech.', eyeType: 'CYBORG', effectType: 'GLITCH', rarity: 'RARE' },
  { id: 'dragon_king', name: 'Gold Dragon', color: '#f1c40f', eyeColor: '#d63031', glowColor: '#d35400', cost: 150, currency: 'crystals', description: 'Mythical power.', eyeType: 'ANGRY', effectType: 'FIRE', rarity: 'RARE' },
  { id: 'emerald_guardian', name: 'Emerald', color: '#2ecc71', eyeColor: '#ffeaa7', glowColor: '#00b894', cost: 100, currency: 'crystals', description: 'Forest protector.', eyeType: 'HOLLOW', effectType: 'NATURE', rarity: 'RARE' },
  { id: 'amethyst_mage', name: 'Amethyst', color: '#8e44ad', eyeColor: '#81ecec', glowColor: '#a29bfe', cost: 120, currency: 'crystals', description: 'Arcane magic.', eyeType: 'KAWAII', effectType: 'GALAXY', rarity: 'RARE' },
  { id: 'ruby_knight', name: 'Ruby', color: '#e74c3c', eyeColor: '#2d3436', glowColor: '#c0392b', cost: 110, currency: 'crystals', description: 'Unstoppable.', eyeType: 'SUNGLASSES', effectType: 'FIRE', rarity: 'RARE' },
  { id: 'diamond_king', name: 'Prism', color: '#74b9ff', eyeColor: '#ffffff', glowColor: '#fff', cost: 200, currency: 'crystals', description: 'Pure light.', eyeType: 'HOLLOW', effectType: 'SPARKLE', rarity: 'RARE' },
  { id: 'angel_cat', name: 'Seraphina', color: '#ffffff', eyeColor: '#74b9ff', glowColor: '#ffeaa7', cost: 80, currency: 'crystals', description: 'Divine.', eyeType: 'HAPPY', effectType: 'SPARKLE', rarity: 'RARE' },
  { id: 'demon_cat', name: 'Diablo', color: '#2c0e0e', eyeColor: '#ff7675', glowColor: '#ff0000', cost: 80, currency: 'crystals', description: 'Underworld.', eyeType: 'ANGRY', effectType: 'FIRE', rarity: 'RARE' },
  { id: 'galaxy_cat', name: 'Nebula', color: '#240046', eyeColor: '#a29bfe', glowColor: '#e056fd', cost: 90, currency: 'crystals', description: 'Stardust.', eyeType: 'HOLLOW', effectType: 'GALAXY', rarity: 'RARE' },
  { id: 'storm_cat', name: 'Storm', color: '#0984e3', eyeColor: '#ffeaa7', glowColor: '#74b9ff', cost: 75, currency: 'crystals', description: 'Electric energy.', eyeType: 'CYBORG', effectType: 'NEON', rarity: 'RARE' },
  { id: 'vampire_cat', name: 'Drac', color: '#2d3436', eyeColor: '#d63031', glowColor: '#d63031', cost: 66, currency: 'crystals', description: 'Night walker.', eyeType: 'ANGRY', effectType: 'SMOKE', rarity: 'RARE' },
  
  // --- NEW RARE SKINS ---
  { id: 'moonlight_whisper', name: 'Moonlight', color: '#b2bec3', eyeColor: '#74b9ff', glowColor: '#74b9ff', cost: 130, currency: 'crystals', description: 'Lunar glow.', eyeType: 'KAWAII', effectType: 'MAGIC', rarity: 'RARE' },
  { id: 'cosmic_jelly', name: 'Jelly', color: 'rgba(162, 155, 254, 0.7)', eyeColor: '#fff', glowColor: '#e056fd', cost: 140, currency: 'crystals', description: 'Wobbly space.', eyeType: 'HOLLOW', effectType: 'GALAXY', rarity: 'RARE' },
  { id: 'cyber_wire', name: 'Wire', color: '#2d3436', eyeColor: '#00d2d3', glowColor: '#00d2d3', cost: 110, currency: 'crystals', description: 'System breach.', eyeType: 'CYBORG', effectType: 'GLITCH', rarity: 'RARE' },
  { id: 'lucky_neko', name: 'Neko Gold', color: '#f1c40f', eyeColor: '#000', glowColor: '#fdcb6e', cost: 188, currency: 'crystals', description: 'Fortunate.', eyeType: 'HAPPY', effectType: 'SPARKLE', rarity: 'RARE' },

  // --- 3. COMMON SKINS (Stars) ---
  { id: 'classic', name: 'Vasya', color: '#2d3436', eyeColor: '#fff', glowColor: '#fdcb6e', cost: 0, currency: 'stars', description: 'The hero.', eyeType: 'NORMAL', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'calico', name: 'Calico', color: '#eccc68', eyeColor: '#2d3436', glowColor: '#fff', cost: 300, currency: 'stars', description: 'Lucky.', eyeType: 'HAPPY', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'siamese', name: 'Siamese', color: '#ffeaa7', eyeColor: '#0984e3', glowColor: '#636e72', cost: 350, currency: 'stars', description: 'Elegant.', eyeType: 'KAWAII', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'sphinx', name: 'Sphinx', color: '#fab1a0', eyeColor: '#636e72', glowColor: '#e17055', cost: 500, currency: 'stars', description: 'Hairless.', eyeType: 'ANGRY', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'persian', name: 'Persian', color: '#dfe6e9', eyeColor: '#a29bfe', glowColor: '#b2bec3', cost: 550, currency: 'stars', description: 'Fluffy.', eyeType: 'NORMAL', effectType: 'SNOW', rarity: 'COMMON' },
  { id: 'tuxedo', name: 'Sir Tux', color: '#2d3436', eyeColor: '#fff', glowColor: '#fff', cost: 400, currency: 'stars', description: 'Dapper.', eyeType: 'SUNGLASSES', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'chef_cat', name: 'Chef', color: '#fff', eyeColor: '#2d3436', glowColor: '#d63031', cost: 800, currency: 'stars', description: 'Cooking.', eyeType: 'HAPPY', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'pirate', name: 'Pirate', color: '#2c3e50', eyeColor: '#f1c40f', glowColor: '#e17055', cost: 900, currency: 'stars', description: 'Yarrr!', eyeType: 'ANGRY', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'detective', name: 'Sherlock', color: '#d35400', eyeColor: '#2d3436', glowColor: '#f1c40f', cost: 1000, currency: 'stars', description: 'Mystery.', eyeType: 'NORMAL', effectType: 'SMOKE', rarity: 'COMMON' },
  { id: 'flower_cat', name: 'Daisy', color: '#55efc4', eyeColor: '#e84393', glowColor: '#e84393', cost: 650, currency: 'stars', description: 'Floral.', eyeType: 'KAWAII', effectType: 'SPARKLE', rarity: 'COMMON' },
  { id: 'luna', name: 'Luna', color: '#6c5ce7', eyeColor: '#a29bfe', glowColor: '#a29bfe', cost: 1200, currency: 'stars', description: 'Moon Witch.', eyeType: 'HOLLOW', effectType: 'GHOST', rarity: 'COMMON' },
  { id: 'sophie', name: 'Sophie', color: '#fd79a8', eyeColor: '#fff', glowColor: '#fab1a0', cost: 1100, currency: 'stars', description: 'Pop Star.', eyeType: 'HAPPY', effectType: 'SPARKLE', rarity: 'COMMON' },
  { id: 'pixel', name: 'Pixel', color: '#00b894', eyeColor: '#000', glowColor: '#55efc4', cost: 1500, currency: 'stars', description: 'Gamer.', eyeType: 'CYBORG', effectType: 'GLITCH', rarity: 'COMMON' },
  { id: 'usa_girl', name: 'USA', color: '#ff7675', eyeColor: '#74b9ff', glowColor: '#74b9ff', cost: 600, currency: 'stars', description: 'Sweet.', eyeType: 'KAWAII', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'china_girl', name: 'China', color: '#d63031', eyeColor: '#000', glowColor: '#fab1a0', cost: 600, currency: 'stars', description: 'Princess.', eyeType: 'NORMAL', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'russia_girl', name: 'Russia', color: '#81ecec', eyeColor: '#0984e3', glowColor: '#ffffff', cost: 600, currency: 'stars', description: 'Winter.', eyeType: 'NORMAL', effectType: 'SNOW', rarity: 'COMMON' },
  { id: 'japan_girl', name: 'Japan', color: '#fd79a8', eyeColor: '#636e72', glowColor: '#ffeaa7', cost: 600, currency: 'stars', description: 'Idol.', eyeType: 'KAWAII', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'ninja', name: 'Ninja', color: '#0984e3', eyeColor: '#fff', glowColor: '#d63031', cost: 400, currency: 'stars', description: 'Stealth.', eyeType: 'ANGRY', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'alien', name: 'Xenon', color: '#a29bfe', eyeColor: '#00ff00', glowColor: '#55efc4', cost: 500, currency: 'stars', description: 'Beep.', eyeType: 'CYBORG', effectType: 'GLITCH', rarity: 'COMMON' },
  { id: 'radioactive', name: 'Tox', color: '#bbad33', eyeColor: '#2d3436', glowColor: '#00b894', cost: 750, currency: 'stars', description: 'Glow.', eyeType: 'HOLLOW', effectType: 'NEON', rarity: 'COMMON' },
  { id: 'ghost', name: 'Boo', color: 'rgba(255,255,255,0.6)', eyeColor: '#000', glowColor: '#74b9ff', cost: 3000, currency: 'stars', description: 'Spooky.', eyeType: 'HOLLOW', effectType: 'GHOST', rarity: 'COMMON' },
  { id: 'gold', name: 'Midas', color: '#f1c40f', eyeColor: '#2d3436', glowColor: '#fff', cost: 2000, currency: 'stars', description: 'Luxury.', eyeType: 'SUNGLASSES', effectType: 'SPARKLE', rarity: 'COMMON' },
  { id: 'pilot', name: 'Ace', color: '#636e72', eyeColor: '#74b9ff', glowColor: '#dfe6e9', cost: 1100, currency: 'stars', description: 'Fly high.', eyeType: 'SUNGLASSES', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'bee', name: 'Bumble', color: '#f1c40f', eyeColor: '#000', glowColor: '#000', cost: 850, currency: 'stars', description: 'Buzz.', eyeType: 'HAPPY', effectType: 'NATURE', rarity: 'COMMON' },
  { id: 'strawberry', name: 'Berry', color: '#e84393', eyeColor: '#00b894', glowColor: '#ffeaa7', cost: 700, currency: 'stars', description: 'Sweet.', eyeType: 'KAWAII', effectType: 'NONE', rarity: 'COMMON' },
  { id: 'cow', name: 'Moo', color: '#fff', secondaryColor: '#000', eyeColor: '#000', glowColor: '#dfe6e9', cost: 600, currency: 'stars', description: 'Farm life.', eyeType: 'NORMAL', effectType: 'NONE', rarity: 'COMMON' },
  
  // --- NEW COMMON SKINS ---
  { id: 'cherry_blossom', name: 'Blossom', color: '#fab1a0', eyeColor: '#d63031', glowColor: '#fd79a8', cost: 1200, currency: 'stars', description: 'Soft petals.', eyeType: 'KAWAII', effectType: 'PETAL', rarity: 'COMMON' },
  { id: 'shadow_ninja', name: 'Shadow', color: '#2d3436', eyeColor: '#6c5ce7', glowColor: '#6c5ce7', cost: 1500, currency: 'stars', description: 'Unseen.', eyeType: 'ANGRY', effectType: 'GHOST', rarity: 'COMMON' },
  { id: 'neon_soda', name: 'Soda Pop', color: '#55efc4', eyeColor: '#fff', glowColor: '#00b894', cost: 1100, currency: 'stars', description: 'Fizzy.', eyeType: 'HAPPY', effectType: 'BUBBLE', rarity: 'COMMON' },
  { id: 'arctic_frost', name: 'Frost', color: '#81ecec', eyeColor: '#0984e3', glowColor: '#74b9ff', cost: 1300, currency: 'stars', description: 'Icy cool.', eyeType: 'NORMAL', effectType: 'SNOW', rarity: 'COMMON' },
  { id: 'flametail', name: 'Ember', color: '#c0392b', eyeColor: '#f1c40f', glowColor: '#e17055', cost: 1400, currency: 'stars', description: 'Hot tail.', eyeType: 'ANGRY', effectType: 'FIRE', rarity: 'COMMON' },
  { id: 'marshmallow', name: 'Mallow', color: '#fff', eyeColor: '#2d3436', glowColor: '#ffeaa7', cost: 900, currency: 'stars', description: 'Soft puff.', eyeType: 'KAWAII', effectType: 'SMOKE', rarity: 'COMMON' },
];

export const CRYSTAL_PACKS = [
    { id: 'pack_small', amount: 50, price: '$5.00', name: 'Pouch of Gems' },
    { id: 'pack_medium', amount: 300, price: '$25.00', name: 'Sack of Gems' },
    { id: 'pack_large', amount: 1500, price: '$100.00', name: 'Chest of Gems' },
    { id: 'pack_huge', amount: 8000, price: '$500.00', name: 'Vault of Gems' },
];

export const PREMIUM_CODES = [
    { id: 'code_1h', durationHours: 1, price: 20, name: '1 Hour VIP' },
    { id: 'code_24h', durationHours: 24, price: 100, name: '24 Hours VIP' }
];