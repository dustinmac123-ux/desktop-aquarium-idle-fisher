// ============================================================================
// Desktop Aquarium Idle-Fisher — Game Data (7 Tiers, 48 Species, Upgrades, Decor)
// ============================================================================

window.FISH_DATA = (() => {
  const ZONES = [
    {
      id: 'shallows',
      name: 'Sunlit Shallows',
      minDepth: 0,
      maxDepth: 120,
      unlockLevel: 0,
      skyTop: '#16243b',
      waterTop: '#1c4d6e',
      waterBot: '#12324d',
      accent: '#63d2ff'
    },
    {
      id: 'twilight',
      name: 'Twilight Drift',
      minDepth: 120,
      maxDepth: 350,
      unlockLevel: 1,
      skyTop: '#11192e',
      waterTop: '#122c4a',
      waterBot: '#0b1b33',
      accent: '#7c8cff'
    },
    {
      id: 'midnight',
      name: 'Midnight Abyss',
      minDepth: 350,
      maxDepth: 750,
      unlockLevel: 2,
      skyTop: '#0b1020',
      waterTop: '#0b172e',
      waterBot: '#060c1a',
      accent: '#c06bff'
    },
    {
      id: 'hadal',
      name: 'Hadal Trench',
      minDepth: 750,
      maxDepth: 1500,
      unlockLevel: 3,
      skyTop: '#070914',
      waterTop: '#090e21',
      waterBot: '#03050d',
      accent: '#42ffd2'
    }
  ];

  // 7-Tier Color-Coded System: Trash -> Divine
  const TIER_ORDER = ['trash', 'common', 'uncommon', 'rare', 'epic', 'legendary', 'divine'];

  const RARITIES = {
    trash:     { id: 'trash',     rank: 0, label: 'Trash',     color: '#8b949e', bg: 'rgba(139, 148, 158, 0.16)', mult: 0.4,  weight: 18 },
    common:    { id: 'common',    rank: 1, label: 'Common',    color: '#d6e4f0', bg: 'rgba(214, 228, 240, 0.14)', mult: 1.0,  weight: 40 },
    uncommon:  { id: 'uncommon',  rank: 2, label: 'Uncommon',  color: '#5ee39a', bg: 'rgba(94, 227, 154, 0.16)',  mult: 1.8,  weight: 22 },
    rare:      { id: 'rare',      rank: 3, label: 'Rare',      color: '#5cb8ff', bg: 'rgba(92, 184, 255, 0.18)',  mult: 3.4,  weight: 11.5 },
    epic:      { id: 'epic',      rank: 4, label: 'Epic',      color: '#c278ff', bg: 'rgba(194, 120, 255, 0.20)', mult: 6.5,  weight: 5.5 },
    legendary: { id: 'legendary', rank: 5, label: 'Legendary', color: '#ffb347', bg: 'rgba(255, 179, 71, 0.22)',  mult: 12.0, weight: 2.3 },
    divine:    { id: 'divine',    rank: 6, label: 'Divine',    color: '#ff70e0', bg: 'rgba(255, 112, 224, 0.24)', mult: 24.0, weight: 0.7 }
  };

  // 48 distinct pixel-art creatures & ocean curiosities (12 per zone, Trash -> Divine)
  const SPECIES = [
    // ==================== ZONE 0: SHALLOWS (12) ====================
    {
      id: 'rusty_boot',
      name: 'Soggy Boot',
      zone: 'shallows',
      rarity: 'trash',
      baseValue: 3,
      minCm: 22, maxCm: 32,
      speed: 0.28,
      tankIncome: 0.3,
      glow: '#8b949e',
      desc: 'Missing its pair. A tiny hermit crab briefly rented the toe.'
    },
    {
      id: 'tin_can',
      name: 'Barnacle Tin Can',
      zone: 'shallows',
      rarity: 'trash',
      baseValue: 4,
      minCm: 8, maxCm: 14,
      speed: 0.32,
      tankIncome: 0.4,
      glow: '#9aa5b1',
      desc: 'Vintage 1994 sardine tin, lightly seasoned with sea salt.'
    },
    {
      id: 'lantern_anchovy',
      name: 'Lantern Anchovy',
      zone: 'shallows',
      rarity: 'common',
      baseValue: 9,
      minCm: 6, maxCm: 14,
      speed: 1.15,
      tankIncome: 1.2,
      glow: '#7cf5ff',
      desc: 'Tiny silver dart with a nose that flickers like a matchstick.'
    },
    {
      id: 'bubble_puffer',
      name: 'Bubble Puffer',
      zone: 'shallows',
      rarity: 'common',
      baseValue: 13,
      minCm: 10, maxCm: 24,
      speed: 0.72,
      tankIncome: 1.6,
      glow: '#ffe680',
      desc: 'Puffs up whenever it gets mildly startled by its own reflection.'
    },
    {
      id: 'glass_shrimp',
      name: 'Glass Shrimp',
      zone: 'shallows',
      rarity: 'common',
      baseValue: 11,
      minCm: 4, maxCm: 9,
      speed: 1.0,
      tankIncome: 1.4,
      glow: '#b8fff3',
      desc: 'So transparent you can see what it had for lunch.'
    },
    {
      id: 'moon_crab',
      name: 'Moon Crab',
      zone: 'shallows',
      rarity: 'uncommon',
      baseValue: 24,
      minCm: 12, maxCm: 28,
      speed: 0.65,
      tankIncome: 2.8,
      glow: '#ffb38a',
      desc: 'Wears a crescent-marked shell and clacks politely at passersby.'
    },
    {
      id: 'sunspot_jelly',
      name: 'Sunspot Jelly',
      zone: 'shallows',
      rarity: 'uncommon',
      baseValue: 28,
      minCm: 18, maxCm: 42,
      speed: 0.55,
      tankIncome: 3.4,
      glow: '#ffcf6b',
      desc: 'Drifts lazily like a warm floating lampshade.'
    },
    {
      id: 'ribbon_eel',
      name: 'Ribbon Eel',
      zone: 'shallows',
      rarity: 'rare',
      baseValue: 56,
      minCm: 45, maxCm: 110,
      speed: 0.95,
      tankIncome: 6.5,
      glow: '#4de1ff',
      desc: 'Unfurls like a silk scarf tossed into a midnight breeze.'
    },
    {
      id: 'leafy_seahorse',
      name: 'Kelp Seahorse',
      zone: 'shallows',
      rarity: 'rare',
      baseValue: 64,
      minCm: 14, maxCm: 28,
      speed: 0.6,
      tankIncome: 7.5,
      glow: '#6be39f',
      desc: 'Disguises itself as a drifting sprig of sunlit seaweed.'
    },
    {
      id: 'peacock_mantis',
      name: 'Prism Mantis',
      zone: 'shallows',
      rarity: 'epic',
      baseValue: 135,
      minCm: 12, maxCm: 22,
      speed: 1.1,
      tankIncome: 15,
      glow: '#c278ff',
      desc: 'Sees sixteen primary colors and packs a supersonic knuckle tap.'
    },
    {
      id: 'golden_koi',
      name: 'Sunburst Sea-Koi',
      zone: 'shallows',
      rarity: 'legendary',
      baseValue: 290,
      minCm: 42, maxCm: 88,
      speed: 0.82,
      tankIncome: 32,
      glow: '#ffb347',
      desc: 'Trails ribbons of liquid sunlight across calm coastal swells.'
    },
    {
      id: 'celestial_manta',
      name: 'Seraph Manta',
      zone: 'shallows',
      rarity: 'divine',
      baseValue: 640,
      minCm: 140, maxCm: 260,
      speed: 0.72,
      tankIncome: 72,
      glow: '#ff70e0',
      desc: 'Glides through the surf like a winged constellation dipped in dawn.'
    },

    // ==================== ZONE 1: TWILIGHT (12) ====================
    {
      id: 'broken_compass',
      name: 'Cracked Compass',
      zone: 'twilight',
      rarity: 'trash',
      baseValue: 8,
      minCm: 6, maxCm: 10,
      speed: 0.3,
      tankIncome: 0.8,
      glow: '#8b949e',
      desc: 'Always points enthusiastically toward the nearest snack.'
    },
    {
      id: 'glass_bottle',
      name: 'Drift Bottle',
      zone: 'twilight',
      rarity: 'trash',
      baseValue: 10,
      minCm: 16, maxCm: 24,
      speed: 0.34,
      tankIncome: 1.0,
      glow: '#9ad1c8',
      desc: 'Contains a soggy grocery list written by a forgotten sailor.'
    },
    {
      id: 'hatchetfish',
      name: 'Silver Hatchetfish',
      zone: 'twilight',
      rarity: 'common',
      baseValue: 26,
      minCm: 8, maxCm: 16,
      speed: 0.9,
      tankIncome: 3.2,
      glow: '#9ed9ff',
      desc: 'Paper-thin and perpetually wearing a tiny worried frown.'
    },
    {
      id: 'sea_angel',
      name: 'Sea Angel',
      zone: 'twilight',
      rarity: 'common',
      baseValue: 32,
      minCm: 3, maxCm: 8,
      speed: 0.8,
      tankIncome: 3.8,
      glow: '#ff96d5',
      desc: 'Flaps miniature translucent wings in slow, hypnotic arcs.'
    },
    {
      id: 'lantern_squid',
      name: 'Firefly Squid',
      zone: 'twilight',
      rarity: 'common',
      baseValue: 36,
      minCm: 6, maxCm: 12,
      speed: 1.05,
      tankIncome: 4.2,
      glow: '#70d6ff',
      desc: 'Blinks in Morse code with tiny sapphire photophores.'
    },
    {
      id: 'barreleye',
      name: 'Barreleye',
      zone: 'twilight',
      rarity: 'uncommon',
      baseValue: 58,
      minCm: 12, maxCm: 22,
      speed: 0.68,
      tankIncome: 6.8,
      glow: '#7cff6b',
      desc: 'Peers straight up through a crystal-clear dome of a forehead.'
    },
    {
      id: 'dumbo_octopus',
      name: 'Dumbo Octopus',
      zone: 'twilight',
      rarity: 'uncommon',
      baseValue: 68,
      minCm: 18, maxCm: 34,
      speed: 0.62,
      tankIncome: 7.8,
      glow: '#ffa1c5',
      desc: 'Flutters ear-like fins and looks perpetually cozy.'
    },
    {
      id: 'vampire_squid',
      name: 'Vampire Squid',
      zone: 'twilight',
      rarity: 'rare',
      baseValue: 125,
      minCm: 20, maxCm: 38,
      speed: 0.78,
      tankIncome: 14,
      glow: '#ff5277',
      desc: 'Dramatically wraps itself in a velvety cape of glowing sparkles.'
    },
    {
      id: 'sunfish_mola',
      name: 'Moonlight Mola',
      zone: 'twilight',
      rarity: 'rare',
      baseValue: 145,
      minCm: 80, maxCm: 190,
      speed: 0.48,
      tankIncome: 16,
      glow: '#8fd3ff',
      desc: 'A floating silver dinner plate with zero urgency in life.'
    },
    {
      id: 'oarfish_fry',
      name: 'Crown Oarfish',
      zone: 'twilight',
      rarity: 'epic',
      baseValue: 290,
      minCm: 90, maxCm: 240,
      speed: 0.85,
      tankIncome: 32,
      glow: '#ff6b6b',
      desc: 'A living silver comet crowned with crimson plumes.'
    },
    {
      id: 'crystal_nautilus',
      name: 'Moonstone Cuttle',
      zone: 'twilight',
      rarity: 'legendary',
      baseValue: 610,
      minCm: 24, maxCm: 48,
      speed: 0.78,
      tankIncome: 66,
      glow: '#ffb347',
      desc: 'Ripples with hypnotic waves of liquid amber and moonlight.'
    },
    {
      id: 'astral_whale',
      name: 'Starlight Pygmy Whale',
      zone: 'twilight',
      rarity: 'divine',
      baseValue: 1350,
      minCm: 160, maxCm: 340,
      speed: 0.56,
      tankIncome: 145,
      glow: '#ff70e0',
      desc: 'Sings lullabies that make constellations shimmer in the waves.'
    },

    // ==================== ZONE 2: MIDNIGHT (12) ====================
    {
      id: 'sunken_porthole',
      name: 'Rusted Porthole',
      zone: 'midnight',
      rarity: 'trash',
      baseValue: 18,
      minCm: 28, maxCm: 40,
      speed: 0.25,
      tankIncome: 1.5,
      glow: '#8b949e',
      desc: 'Brass frame from a long-lost steamer, still oddly shiny.'
    },
    {
      id: 'tangled_buoy',
      name: 'Sunken Buoy',
      zone: 'midnight',
      rarity: 'trash',
      baseValue: 22,
      minCm: 30, maxCm: 46,
      speed: 0.28,
      tankIncome: 1.8,
      glow: '#a0aec0',
      desc: 'A sleepy bell-buoy that clangs softly when bumped.'
    },
    {
      id: 'blobfish',
      name: 'Cozy Blobfish',
      zone: 'midnight',
      rarity: 'common',
      baseValue: 64,
      minCm: 22, maxCm: 40,
      speed: 0.45,
      tankIncome: 7.2,
      glow: '#ffb8c6',
      desc: 'A squishy gelatinous friend who prefers not to rush.'
    },
    {
      id: 'giant_isopod',
      name: 'Giant Isopod',
      zone: 'midnight',
      rarity: 'common',
      baseValue: 74,
      minCm: 25, maxCm: 48,
      speed: 0.55,
      tankIncome: 8.4,
      glow: '#b4c5e4',
      desc: 'Armored deep-sea roly-poly that naps for weeks at a time.'
    },
    {
      id: 'black_dragonfish',
      name: 'Soot Dragonfish',
      zone: 'midnight',
      rarity: 'common',
      baseValue: 82,
      minCm: 20, maxCm: 42,
      speed: 0.92,
      tankIncome: 9.2,
      glow: '#ff6b8b',
      desc: 'Carries a ruby chin-barbel that glows in pitch-black currents.'
    },
    {
      id: 'fangtooth',
      name: 'Pocket Fangtooth',
      zone: 'midnight',
      rarity: 'uncommon',
      baseValue: 130,
      minCm: 12, maxCm: 20,
      speed: 1.05,
      tankIncome: 14.5,
      glow: '#c9a0ff',
      desc: 'Fierce teeth, tiny body, surprisingly fond of aquarium bubbles.'
    },
    {
      id: 'anglerfish',
      name: 'Lantern Angler',
      zone: 'midnight',
      rarity: 'uncommon',
      baseValue: 155,
      minCm: 24, maxCm: 65,
      speed: 0.62,
      tankIncome: 17,
      glow: '#fff066',
      desc: 'Carries its own cozy reading lamp wherever it swims.'
    },
    {
      id: 'pelican_eel',
      name: 'Gulper Eel',
      zone: 'midnight',
      rarity: 'rare',
      baseValue: 280,
      minCm: 60, maxCm: 140,
      speed: 0.82,
      tankIncome: 30,
      glow: '#ff70c8',
      desc: 'Mostly jaw, tail, and a tiny glowing beacon at the tip.'
    },
    {
      id: 'frilled_shark',
      name: 'Frilled Eel-Shark',
      zone: 'midnight',
      rarity: 'rare',
      baseValue: 320,
      minCm: 95, maxCm: 180,
      speed: 0.86,
      tankIncome: 34,
      glow: '#78b7ff',
      desc: 'Ancient ruffled swimmer that loops through midnight currents.'
    },
    {
      id: 'ghost_shark',
      name: 'Ghost Chimaera',
      zone: 'midnight',
      rarity: 'epic',
      baseValue: 590,
      minCm: 55, maxCm: 120,
      speed: 0.9,
      tankIncome: 62,
      glow: '#9bf6ff',
      desc: 'Stitched with luminescent seams like a spectral plushie.'
    },
    {
      id: 'abyssal_kraken',
      name: 'Teacup Kraken',
      zone: 'midnight',
      rarity: 'legendary',
      baseValue: 1250,
      minCm: 48, maxCm: 110,
      speed: 0.74,
      tankIncome: 135,
      glow: '#ffb347',
      desc: 'A miniature mythic kraken with big ambitions and polite tentacles.'
    },
    {
      id: 'eclipse_serpent',
      name: 'Eclipse Leviathan',
      zone: 'midnight',
      rarity: 'divine',
      baseValue: 2700,
      minCm: 220, maxCm: 420,
      speed: 0.68,
      tankIncome: 280,
      glow: '#ff70e0',
      desc: 'Crowned with a golden corona that turns the abyss into twilight.'
    },

    // ==================== ZONE 3: HADAL (12) ====================
    {
      id: 'abyssal_gear',
      name: 'Clockwork Cog',
      zone: 'hadal',
      rarity: 'trash',
      baseValue: 40,
      minCm: 12, maxCm: 22,
      speed: 0.28,
      tankIncome: 3.5,
      glow: '#9aa5b1',
      desc: 'A mysterious brass gear ticking faintly at 1,500 meters deep.'
    },
    {
      id: 'pressure_gauge',
      name: 'Crushed Gauge',
      zone: 'hadal',
      rarity: 'trash',
      baseValue: 48,
      minCm: 10, maxCm: 16,
      speed: 0.3,
      tankIncome: 4.0,
      glow: '#a0aec0',
      desc: 'Needle permanently pegged at "WAY TOO DEEP".'
    },
    {
      id: 'comb_jelly',
      name: 'Starlight Comb-Jelly',
      zone: 'hadal',
      rarity: 'common',
      baseValue: 150,
      minCm: 10, maxCm: 24,
      speed: 0.6,
      tankIncome: 16,
      glow: '#5effea',
      desc: 'Ripples with tiny rainbow neon cilia along its sides.'
    },
    {
      id: 'snailfish',
      name: 'Hadal Snailfish',
      zone: 'hadal',
      rarity: 'common',
      baseValue: 175,
      minCm: 14, maxCm: 26,
      speed: 0.65,
      tankIncome: 19,
      glow: '#ffd1dc',
      desc: 'Translucent rosy tadpole that thrives under crushing pressure.'
    },
    {
      id: 'sea_pig',
      name: 'Pink Sea-Pig',
      zone: 'hadal',
      rarity: 'common',
      baseValue: 190,
      minCm: 10, maxCm: 18,
      speed: 0.42,
      tankIncome: 21,
      glow: '#ffadc2',
      desc: 'Plump, waddling abyssal friend with tiny tube-feet.'
    },
    {
      id: 'void_axolotl',
      name: 'Abyssal Axolotl',
      zone: 'hadal',
      rarity: 'uncommon',
      baseValue: 310,
      minCm: 16, maxCm: 32,
      speed: 0.72,
      tankIncome: 34,
      glow: '#ff85f7',
      desc: 'Smiles serenely from the deepest trench on Earth.'
    },
    {
      id: 'biolume_nautilus',
      name: 'Starry Nautilus',
      zone: 'hadal',
      rarity: 'uncommon',
      baseValue: 350,
      minCm: 18, maxCm: 36,
      speed: 0.58,
      tankIncome: 38,
      glow: '#ffe066',
      desc: 'Spiraled shell inlaid with constellations of glowing pearls.'
    },
    {
      id: 'sea_dragon',
      name: 'Abyssal Sea Dragon',
      zone: 'hadal',
      rarity: 'rare',
      baseValue: 640,
      minCm: 40, maxCm: 90,
      speed: 0.8,
      tankIncome: 68,
      glow: '#54ffd0',
      desc: 'Draped in luminous leafy tendrils that drift like aurora.'
    },
    {
      id: 'coelacanth',
      name: 'Cosmic Coelacanth',
      zone: 'hadal',
      rarity: 'rare',
      baseValue: 780,
      minCm: 90, maxCm: 180,
      speed: 0.65,
      tankIncome: 82,
      glow: '#6ea8ff',
      desc: 'An ancient living fossil dusted with midnight stardust.'
    },
    {
      id: 'phantom_jelly',
      name: 'Phantom Giant Jelly',
      zone: 'hadal',
      rarity: 'epic',
      baseValue: 1450,
      minCm: 110, maxCm: 280,
      speed: 0.5,
      tankIncome: 155,
      glow: '#c278ff',
      desc: 'Trails four velvet violet ribbons through the silent trench.'
    },
    {
      id: 'glass_leviathan',
      name: 'Glass-Bell Leviathan',
      zone: 'hadal',
      rarity: 'legendary',
      baseValue: 2900,
      minCm: 120, maxCm: 320,
      speed: 0.5,
      tankIncome: 310,
      glow: '#ffb347',
      desc: 'A mythic crystal medusa said to hum lullabies to passing boats.'
    },
    {
      id: 'cosmic_leviathan',
      name: 'Aether World-Koi',
      zone: 'hadal',
      rarity: 'divine',
      baseValue: 6400,
      minCm: 260, maxCm: 520,
      speed: 0.6,
      tankIncome: 680,
      glow: '#ff70e0',
      desc: 'A primordial spirit of the trench carrying entire nebulae on its fins.'
    },

    // ==================== BOTTOM DWELLERS (12 · Trap Exclusives & Seabed Life) ====================
    {
      id: 'hermit_crab', name: 'Cozy Hermit Crab', zone: 'shallows', rarity: 'common', bottomDweller: true,
      baseValue: 16, minCm: 5, maxCm: 12, speed: 0.42, tankIncome: 2.0, glow: '#ff9e70',
      desc: 'Carries a spiraled cottage on its back and peeks out shyly.'
    },
    {
      id: 'red_starfish', name: 'Ruby Sea-Star', zone: 'shallows', rarity: 'common', bottomDweller: true,
      baseValue: 18, minCm: 10, maxCm: 24, speed: 0.30, tankIncome: 2.2, glow: '#ff6b6b',
      desc: 'Clings dramatically to glass walls with five velvety arms.'
    },
    {
      id: 'sea_urchin', name: 'Pincushion Urchin', zone: 'shallows', rarity: 'common', bottomDweller: true,
      baseValue: 20, minCm: 7, maxCm: 15, speed: 0.25, tankIncome: 2.4, glow: '#c278ff',
      desc: 'Spiky violet pom-pom that wears tiny pebbles as hats.'
    },
    {
      id: 'sand_dollar', name: 'Living Sand Dollar', zone: 'shallows', rarity: 'uncommon', bottomDweller: true,
      baseValue: 38, minCm: 8, maxCm: 14, speed: 0.32, tankIncome: 4.5, glow: '#ffe57f',
      desc: 'Literally worth its weight in sand dollars — etched with a five-petal star.'
    },
    {
      id: 'blue_lobster', name: 'Sapphire Lobster', zone: 'shallows', rarity: 'rare', bottomDweller: true,
      baseValue: 95, minCm: 25, maxCm: 52, speed: 0.55, tankIncome: 11, glow: '#5cb8ff',
      desc: 'A one-in-two-million electric-blue reef crustacean.'
    },
    {
      id: 'brittle_star', name: 'Neon Brittle-Star', zone: 'twilight', rarity: 'uncommon', bottomDweller: true,
      baseValue: 72, minCm: 14, maxCm: 32, speed: 0.60, tankIncome: 8.2, glow: '#5effea',
      desc: 'Slender glowing ribbons that dance across twilight silt.'
    },
    {
      id: 'spider_crab', name: 'Long-Legged Spider Crab', zone: 'twilight', rarity: 'rare', bottomDweller: true,
      baseValue: 165, minCm: 45, maxCm: 120, speed: 0.48, tankIncome: 19, glow: '#ff926b',
      desc: 'Gentle stilt-walking giant with surprisingly polite manners.'
    },
    {
      id: 'king_lobster', name: 'Royal Reef Lobster', zone: 'twilight', rarity: 'epic', bottomDweller: true,
      baseValue: 340, minCm: 32, maxCm: 68, speed: 0.62, tankIncome: 38, glow: '#ff70c8',
      desc: 'Draped in magenta and gold armor fit for an underwater court.'
    },
    {
      id: 'horseshoe_crab', name: 'Ancient Horseshoe Crab', zone: 'midnight', rarity: 'rare', bottomDweller: true,
      baseValue: 310, minCm: 30, maxCm: 58, speed: 0.44, tankIncome: 34, glow: '#7cf5ff',
      desc: 'Unchanged for 450 million years and still vibing on the seabed.'
    },
    {
      id: 'yeti_crab', name: 'Fluffy Yeti Crab', zone: 'midnight', rarity: 'epic', bottomDweller: true,
      baseValue: 640, minCm: 14, maxCm: 28, speed: 0.52, tankIncome: 70, glow: '#e0f7ff',
      desc: 'Waves fuzzy white mittens near warm hydrothermal vents.'
    },
    {
      id: 'abyssal_king_crab', name: 'Obsidian King Crab', zone: 'hadal', rarity: 'legendary', bottomDweller: true,
      baseValue: 2600, minCm: 65, maxCm: 145, speed: 0.50, tankIncome: 285, glow: '#ffb347',
      desc: 'Crowned sovereign of the abyssal floor with molten-gold joints.'
    },
    {
      id: 'astral_starfish', name: 'Celestial Sun-Star', zone: 'hadal', rarity: 'divine', bottomDweller: true,
      baseValue: 5800, minCm: 40, maxCm: 95, speed: 0.46, tankIncome: 620, glow: '#ff70e0',
      desc: 'A living fallen star that turns the ocean floor into a galaxy.'
    }
  ];

  // 4 Purchasable Seabed Traps for Catching Bunches of Bottom Dwellers
  const TRAP_TIERS = [
    {
      id: 'wicker', name: 'Wicker Crab Pot', color: '#5ee39a', cost: 120,
      intervalSec: 32, minCatch: 2, maxCatch: 3, minRank: 1, maxRank: 3, shinyBonus: 0.02, mutBonus: 0.04,
      desc: 'Catches 2–3 crabs, starfish & urchins every 32s (Common–Rare).'
    },
    {
      id: 'iron', name: 'Iron Lobster Cage', color: '#5cb8ff', cost: 420,
      intervalSec: 28, minCatch: 3, maxCatch: 4, minRank: 2, maxRank: 4, shinyBonus: 0.05, mutBonus: 0.08,
      desc: 'Catches 3–4 lobsters & reef crawlers every 28s (Uncommon–Epic).'
    },
    {
      id: 'bento', name: 'Deep-Sea Bento Trap', color: '#c278ff', cost: 1400,
      intervalSec: 24, minCatch: 4, maxCatch: 5, minRank: 3, maxRank: 5, shinyBonus: 0.08, mutBonus: 0.14,
      desc: 'Catches 4–5 deep crawlers every 24s (Rare–Legendary · +14% Mut!).'
    },
    {
      id: 'abyssal_trap', name: 'Abyssal Biolume Cage', color: '#ff70e0', cost: 4500,
      intervalSec: 20, minCatch: 5, maxCatch: 7, minRank: 4, maxRank: 6, shinyBonus: 0.16, mutBonus: 0.22,
      desc: 'Catches 5–7 mythic seabed dwellers every 20s (Epic–Divine!).'
    }
  ];

  function getTrapById(id) {
    return TRAP_TIERS.find(t => t.id === id) || TRAP_TIERS[0];
  }

  // 10 Unlockable Pixel-Art Boats with Unique Passive Bonuses
  const BOATS = [
    {
      id: 'trawler', name: 'Cozy Trawler', cost: 0, glow: '#ffe57f',
      speedMult: 1.0, netBonus: 0, luckBonus: 0, sellMult: 1.0, tankMult: 1.0, shinyBonus: 0, mutBonus: 0,
      desc: 'Your trusty starter trawler with a warm harbor lantern.'
    },
    {
      id: 'sampan', name: 'Bamboo Sampan', cost: 150, glow: '#a8ffcf',
      speedMult: 1.12, netBonus: 2, luckBonus: 0.12, sellMult: 1.0, tankMult: 1.0, shinyBonus: 0.01, mutBonus: 0,
      desc: '+12% Speed · +12% Luck · Nimble woven-roof coastal glider.'
    },
    {
      id: 'skiff', name: 'Lobster Skiff', cost: 380, glow: '#7cf5ff',
      speedMult: 1.15, netBonus: 6, luckBonus: 0.15, sellMult: 1.10, tankMult: 1.0, shinyBonus: 0.01, mutBonus: 0.01,
      desc: '+15% Speed · +6 Net Size · +10% Sell Value.'
    },
    {
      id: 'steamboat', name: 'Brass Steamboat', cost: 850, glow: '#ffcf6b',
      speedMult: 1.24, netBonus: 8, luckBonus: 0.22, sellMult: 1.15, tankMult: 1.05, shinyBonus: 0.02, mutBonus: 0.02,
      desc: '+24% Speed · +15% Sell Value · Twin-stack brass paddle-steamer.'
    },
    {
      id: 'longship', name: 'Viking Longship', cost: 1600, glow: '#ff7b54',
      speedMult: 1.28, netBonus: 12, luckBonus: 0.30, sellMult: 1.18, tankMult: 1.10, shinyBonus: 0.02, mutBonus: 0.03,
      desc: '+28% Speed · +12 Net Size · +18% Sell · Dragon-prow raider!'
    },
    {
      id: 'research_sub', name: 'Research Sub', cost: 2900, glow: '#ffe57f',
      speedMult: 1.25, netBonus: 14, luckBonus: 0.45, sellMult: 1.20, tankMult: 1.12, shinyBonus: 0.04, mutBonus: 0.06,
      desc: '+45% Luck · +6% Mutation 🧬 · Abyssal sonar cruiser.'
    },
    {
      id: 'galleon', name: 'Pirate Galleon', cost: 5200, glow: '#ffb347',
      speedMult: 1.32, netBonus: 16, luckBonus: 0.55, sellMult: 1.35, tankMult: 1.20, shinyBonus: 0.05, mutBonus: 0.05,
      desc: '+35% Sell Value · +20% Tank Coins · Gold-trimmed treasure brig.'
    },
    {
      id: 'catamaran', name: 'Biolume Catamaran', cost: 8800, glow: '#5effea',
      speedMult: 1.42, netBonus: 18, luckBonus: 0.70, sellMult: 1.30, tankMult: 1.22, shinyBonus: 0.10, mutBonus: 0.07,
      desc: '+42% Speed · +10% Shiny ✨ · Neon twin-hull deep glider.'
    },
    {
      id: 'ghost_ship', name: 'Phantom Galleon', cost: 14500, glow: '#5ee39a',
      speedMult: 1.45, netBonus: 22, luckBonus: 0.95, sellMult: 1.40, tankMult: 1.25, shinyBonus: 0.10, mutBonus: 0.12,
      desc: '+95% Luck · +12% Mutation 🧬 · +10% Shiny ✨ · Spectral mist ship.'
    },
    {
      id: 'aether_yacht', name: 'Aether Star-Cruiser', cost: 25000, glow: '#ff70e0',
      speedMult: 1.55, netBonus: 28, luckBonus: 1.30, sellMult: 1.55, tankMult: 1.35, shinyBonus: 0.14, mutBonus: 0.14,
      desc: '+55% Speed · +28 Net · +130% Luck · +55% Sell · Mythic starlight vessel!'
    }
  ];

  function getBoatById(id) {
    return BOATS.find(b => b.id === id) || BOATS[0];
  }

  // Gear Upgrade Groups
  const UPGRADE_GROUPS = [
    { id: 'boat', label: '🚤 Boat',          color: '#63d2ff' },
    { id: 'line', label: '🎣 Line & Tackle', color: '#ffb347' },
    { id: 'fish', label: '🐠 Fish & Tank',   color: '#5ee39a' }
  ];

  // Boat & Gear Upgrades
  const UPGRADES = [
    {
      id: 'net',
      group: 'line',
      name: 'Trawl Net',
      icon: '🕸️',
      desc: 'Widens net sweep, reduces Trash & boosts Rare–Divine odds.',
      maxLevel: 8,
      baseCost: 35,
      costScale: 2.15,
      levels: [
        'Tattered Mesh', 'Hemp Trawl', 'Reinforced Twine', 'Coral-Weave Net',
        'Biolume Silk', 'Abyssal Carbon', 'Starlight Seine', 'Quantum Weave', 'Mythic Gossamer'
      ]
    },
    {
      id: 'winch',
      group: 'line',
      name: 'Depth Winch',
      icon: '⚓',
      desc: 'Unlocks deeper ocean zones & bizarre creatures.',
      maxLevel: 3,
      baseCost: 120,
      costScale: 3.4,
      levels: ['Shallows (120m)', 'Twilight (350m)', 'Midnight (750m)', 'Hadal (1500m)']
    },
    {
      id: 'engine',
      group: 'boat',
      name: 'Boat Engine',
      icon: '🚤',
      desc: 'Faster trolling speed & shorter haul intervals.',
      maxLevel: 8,
      baseCost: 45,
      costScale: 2.0,
      levels: [
        'Oar & Sail', 'Put-Put 2HP', 'Cozy Steam', 'Brass Turbine',
        'Kelp Bio-Jet', 'Whisper Electric', 'Hydro-Pulse', 'Abyssal Drive', 'Aether Wake'
      ]
    },
    {
      id: 'lantern',
      group: 'line',
      name: 'Biolume Lure',
      icon: '🏮',
      desc: 'Attracts more fish & boosts Shiny ✨ & Divine chance.',
      maxLevel: 8,
      baseCost: 60,
      costScale: 2.1,
      levels: [
        'Tallow Candle', 'Oil Lantern', 'Amber Beacon', 'Sea-Glow Jar',
        'Prism Lamp', 'Angler Bulb', 'Aurora Coil', 'Starlight Core', 'Astral Flare'
      ]
    },
    {
      id: 'tankCap',
      group: 'fish',
      name: 'Aquarium Size',
      icon: '🐠',
      desc: 'Hold more fish in your tank (+2 slots/lvl) & boost tank coins.',
      maxLevel: 8,
      baseCost: 75,
      costScale: 2.1,
      levels: [
        '6 Fish Tank', '8 Fish Tank', '10 Fish Tank', '12 Fish Tank',
        '14 Fish Tank', '16 Fish Tank', '18 Fish Tank', '20 Fish Tank', '22 Fish Tank'
      ]
    },
    {
      id: 'bucketCap',
      group: 'boat',
      name: 'Ice Hold',
      icon: '🪣',
      desc: 'Expands Catch Bucket storage (+20 slots/lvl) for long AFK hauls.',
      maxLevel: 6,
      baseCost: 55,
      costScale: 1.95,
      levels: [
        '50 Bucket Slots', '70 Bucket Slots', '90 Bucket Slots',
        '110 Bucket Slots', '130 Bucket Slots', '150 Bucket Slots', '170 Bucket Slots'
      ]
    },
    {
      id: 'market',
      group: 'boat',
      name: 'Fish Market',
      icon: '💰',
      desc: 'Boosts all fish sell values (+15%/lvl) when selling from Bucket.',
      maxLevel: 8,
      baseCost: 85,
      costScale: 2.15,
      levels: [
        'Base Prices', 'Dock Stall (+15%)', 'Pier Co-op (+30%)', 'Harbor Mart (+45%)',
        'Seafood Bistro (+60%)', 'Rare Auction (+75%)', 'Royal Purveyor (+90%)',
        'Abyssal Exchange (+105%)', 'Golden Guild (+120%)'
      ]
    },
    {
      id: 'incubator',
      group: 'fish',
      name: 'Warm Incubator',
      icon: '🌡️',
      desc: 'Faster egg hatching (-10%/lvl) & +1 Egg Slot at Lv 2 and Lv 5.',
      maxLevel: 6,
      baseCost: 110,
      costScale: 2.2,
      levels: [
        '3 Slots · Standard', '3 Slots · -10% Time', '4 Slots · -20% Time',
        '4 Slots · -30% Time', '4 Slots · -40% Time', '5 Slots · -50% Time', '5 Slots · -60% Time'
      ]
    },
    {
      id: 'dojo',
      group: 'fish',
      name: 'Battle Dojo',
      icon: '🥊',
      desc: 'Boosts Battle XP (+20%/lvl) & Battle Coin rewards (+15%/lvl).',
      maxLevel: 6,
      baseCost: 95,
      costScale: 2.1,
      levels: [
        'Driftwood Ring', 'Kelp Sparring', 'Coral Arena',
        'Tide Gym', 'Abyssal Coliseum', 'Leviathan Dojo', 'Celestial Stadium'
      ]
    }
  ];

  // 3-Branch Skill Tree (12 Nodes unlocked with Skill Points earned from gameplay)
  const SKILL_BRANCHES = [
    { id: 'fishing',  name: '🎣 Master Trawler',   color: '#63d2ff' },
    { id: 'aquarium', name: '🐠 Tank Alchemist',   color: '#5ee39a' },
    { id: 'battle',   name: '⚔️ Abyssal Trainer',  color: '#ffb347' }
  ];

  const SKILLS = [
    // Fishing Branch
    { id: 'auto_chum',    branch: 'fishing',  tier: 1, cost: 1, req: null,          icon: '✨', name: 'Auto-Chum',      desc: 'Automatically drops free glowing chum in the ocean every 18s.' },
    { id: 'double_haul',  branch: 'fishing',  tier: 2, cost: 2, req: 'auto_chum',   icon: '🕸️', name: 'Double Haul',    desc: '20% chance each net catch hauls a bonus fish.' },
    { id: 'trash_gold',   branch: 'fishing',  tier: 3, cost: 2, req: 'double_haul', icon: '♻️', name: 'Trash Recycler', desc: 'Trash catches are worth 3× Sand Dollars.' },
    { id: 'divine_luck',  branch: 'fishing',  tier: 4, cost: 3, req: 'trash_gold',  icon: '🌟', name: 'Divine Compass', desc: '+65% Legendary & Divine fish spawn odds.' },

    // Aquarium & Breeding Branch
    { id: 'tank_aura',    branch: 'aquarium', tier: 1, cost: 1, req: null,          icon: '💧', name: 'Bubble Filter',  desc: '+25% passive Aquarium coin income.' },
    { id: 'shiny_genes',  branch: 'aquarium', tier: 2, cost: 2, req: 'tank_aura',   icon: '💎', name: 'Prismatic Genes',desc: '+15% Shiny breeding odds & +4% wild Shiny chance.' },
    { id: 'mutagen',      branch: 'aquarium', tier: 3, cost: 2, req: 'shiny_genes', icon: '🧬', name: 'Mutagen Reef',   desc: '+15% Tier-Up Mutation chance when breeding eggs.' },
    { id: 'twin_eggs',    branch: 'aquarium', tier: 4, cost: 3, req: 'mutagen',     icon: '🐣', name: 'Twin Clutch',    desc: '25% chance hatching an egg produces twin baby fish!' },

    // Battle Branch
    { id: 'iron_scales',  branch: 'battle',   tier: 1, cost: 1, req: null,          icon: '🛡️', name: 'Iron Scales',    desc: 'All Tank Fish gain +15% Max HP & DEF in battle.' },
    { id: 'sharp_fins',   branch: 'battle',   tier: 2, cost: 2, req: 'iron_scales', icon: '💥', name: 'Sharp Fins',     desc: '+18% ATK & 12% Critical Hit (1.5× dmg) in battle.' },
    { id: 'mentor_xp',    branch: 'battle',   tier: 3, cost: 2, req: 'sharp_fins',  icon: '📖', name: 'Mentor Aura',    desc: 'Bench fish in your Tank earn 100% XP on battle wins.' },
    { id: 'champ_bounty', branch: 'battle',   tier: 4, cost: 3, req: 'mentor_xp',   icon: '🏆', name: 'Champ Bounty',   desc: '+50% Battle Coin rewards & recruited wild fish gain +1 Lv.' }
  ];

  // 16 Distinct Fish Mutations (passive buffs + active Pokémon-style battle abilities)
  const MUTATIONS = [
    { id: 'biolume',       name: 'Bioluminescent', color: '#5effea', sellMult: 1.15, tankMult: 1.35, hpMult: 1.0,  atkMult: 1.0,  defMult: 1.0,  spdMult: 1.05, xpMult: 1.0,  desc: '+35% Tank Coins · Battle: 15% chance to dazzle foe (miss).' },
    { id: 'gilded',        name: 'Gilded',         color: '#ffd166', sellMult: 1.60, tankMult: 1.25, hpMult: 1.0,  atkMult: 1.05, defMult: 1.05, spdMult: 1.0,  xpMult: 1.0,  desc: '+60% Sell Value & +25% Tank Coins · Battle: +30% Win Coins.' },
    { id: 'armored',       name: 'Armored',        color: '#9fb8cc', sellMult: 1.15, tankMult: 1.10, hpMult: 1.15, atkMult: 1.0,  defMult: 1.30, spdMult: 0.92, xpMult: 1.0,  desc: '+30% DEF & +15% HP · Battle: -15% damage taken.' },
    { id: 'venomous',      name: 'Venomous',       color: '#80ff66', sellMult: 1.20, tankMult: 1.15, hpMult: 1.0,  atkMult: 1.15, defMult: 1.0,  spdMult: 1.05, xpMult: 1.0,  desc: '+15% ATK · Battle: Attacks deal +8% foe Max HP poison.' },
    { id: 'voltaic',       name: 'Voltaic',        color: '#fff066', sellMult: 1.25, tankMult: 1.20, hpMult: 1.0,  atkMult: 1.15, defMult: 1.0,  spdMult: 1.25, xpMult: 1.0,  desc: '+25% SPD & +15% ATK · Battle: 20% chance for +35% shock dmg.' },
    { id: 'crystalline',   name: 'Crystalline',    color: '#8cf0ff', sellMult: 1.40, tankMult: 1.25, hpMult: 1.05, atkMult: 1.0,  defMult: 1.20, spdMult: 1.0,  xpMult: 1.0,  desc: '+40% Sell Value & +20% DEF · Battle: Reflects 15% damage.' },
    { id: 'spectral',      name: 'Spectral',       color: '#c9a8ff', sellMult: 1.30, tankMult: 1.25, hpMult: 0.95, atkMult: 1.10, defMult: 1.0,  spdMult: 1.15, xpMult: 1.10, desc: '+25% Tank Coins · Battle: 18% chance to phase through hits.' },
    { id: 'volcanic',      name: 'Volcanic',       color: '#ff6b4a', sellMult: 1.25, tankMult: 1.20, hpMult: 1.05, atkMult: 1.30, defMult: 1.0,  spdMult: 1.0,  xpMult: 1.0,  desc: '+30% ATK · Battle: Ultimate moves deal +25% scorch dmg.' },
    { id: 'abyssal_mut',   name: 'Abyssal',        color: '#a855f7', sellMult: 1.35, tankMult: 1.20, hpMult: 1.05, atkMult: 1.25, defMult: 1.0,  spdMult: 1.0,  xpMult: 1.10, desc: '+25% ATK & +20% Tank Coins · Battle: Drains 20% dmg as HP.' },
    { id: 'colossal',      name: 'Colossal',       color: '#ff9f43', sellMult: 1.35, tankMult: 1.25, hpMult: 1.35, atkMult: 1.12, defMult: 1.10, spdMult: 0.90, xpMult: 1.0,  desc: '+35% Size & +35% HP · Swims giant in tank & hits heavier.' },
    { id: 'miniature',     name: 'Miniature',      color: '#ff96d5', sellMult: 1.25, tankMult: 1.40, hpMult: 0.90, atkMult: 1.05, defMult: 1.0,  spdMult: 1.25, xpMult: 1.25, desc: '+40% Tank Coins & +25% XP · Battle: 18% nimble dodge.' },
    { id: 'prismatic',     name: 'Prismatic',      color: '#ff70e0', sellMult: 1.50, tankMult: 1.50, hpMult: 1.05, atkMult: 1.10, defMult: 1.05, spdMult: 1.05, xpMult: 1.10, desc: '+50% Sell & Tank Coins · Battle: +20% elemental move dmg.' },
    { id: 'frostbitten',   name: 'Frostbitten',    color: '#7cc8ff', sellMult: 1.20, tankMult: 1.15, hpMult: 1.15, atkMult: 1.0,  defMult: 1.20, spdMult: 0.95, xpMult: 1.0,  desc: '+20% DEF & +15% HP · Battle: Chills foe (-18% next attack).' },
    { id: 'vampiric',      name: 'Vampiric',       color: '#ff4d6d', sellMult: 1.30, tankMult: 1.20, hpMult: 1.0,  atkMult: 1.20, defMult: 1.0,  spdMult: 1.10, xpMult: 1.0,  desc: '+20% ATK · Battle: Heals 25% of all damage dealt.' },
    { id: 'chrono',        name: 'Chrono',         color: '#70f8ff', sellMult: 1.35, tankMult: 1.30, hpMult: 1.0,  atkMult: 1.05, defMult: 1.05, spdMult: 1.25, xpMult: 1.30, desc: '+25% SPD & +30% XP · Battle: Ultimate cooldown -1 turn.' },
    { id: 'celestial_mut', name: 'Celestial',      color: '#ffe878', sellMult: 1.65, tankMult: 1.60, hpMult: 1.30, atkMult: 1.30, defMult: 1.30, spdMult: 1.15, xpMult: 1.25, desc: '+30% All Stats & +60% Tank Coins · Battle: +10% HP regen/turn.' }
  ];

  function getMutationById(id) {
    if (!id) return null;
    return MUTATIONS.find(m => m.id === id) || null;
  }

  // 6 Color-Coded Chum Tiers (Free Breadcrumbs -> Divine Aether Nectar)
  const CHUM_TIERS = [
    {
      id: 'basic',
      name: 'Breadcrumbs',
      tierLabel: 'Common',
      color: '#ffe57f',
      packCost: 0,
      packQty: 0, // infinite
      duration: 7,
      radius: 230,
      rarityBoost: 0,
      divineBoost: 0,
      shinyBonus: 0,
      mutBonus: 0,
      desc: 'Free unlimited crumbs. Gently lures nearby fish.'
    },
    {
      id: 'uncommon',
      name: 'Shrimp Pellets',
      tierLabel: 'Uncommon',
      color: '#5ee39a',
      packCost: 25,
      packQty: 5,
      duration: 10,
      radius: 275,
      rarityBoost: 0.40,
      divineBoost: 0.25,
      shinyBonus: 0.02,
      mutBonus: 0.03,
      desc: '10s · +40% Uncommon/Rare spawn luck & wider pull.'
    },
    {
      id: 'rare',
      name: 'Biolume Paste',
      tierLabel: 'Rare',
      color: '#5cb8ff',
      packCost: 75,
      packQty: 5,
      duration: 12,
      radius: 320,
      rarityBoost: 0.80,
      divineBoost: 0.60,
      shinyBonus: 0.06,
      mutBonus: 0.06,
      desc: '12s · +80% Rare/Epic luck & +6% Shiny ✨ chance.'
    },
    {
      id: 'epic',
      name: 'Mutagen Krill',
      tierLabel: 'Epic',
      color: '#c278ff',
      packCost: 180,
      packQty: 5,
      duration: 14,
      radius: 360,
      rarityBoost: 1.25,
      divineBoost: 1.10,
      shinyBonus: 0.08,
      mutBonus: 0.18,
      desc: '14s · +125% Epic/Legendary luck & +18% Mutation 🧬 chance.'
    },
    {
      id: 'legendary',
      name: 'Gilded Caviar',
      tierLabel: 'Legendary',
      color: '#ffb347',
      packCost: 420,
      packQty: 5,
      duration: 16,
      radius: 410,
      rarityBoost: 1.80,
      divineBoost: 1.80,
      shinyBonus: 0.14,
      mutBonus: 0.14,
      desc: '16s · +180% Legendary/Divine luck & +14% Shiny ✨ chance.'
    },
    {
      id: 'divine',
      name: 'Aether Nectar',
      tierLabel: 'Divine',
      color: '#ff70e0',
      packCost: 950,
      packQty: 5,
      duration: 18,
      radius: 460,
      rarityBoost: 2.50,
      divineBoost: 3.00,
      shinyBonus: 0.22,
      mutBonus: 0.25,
      desc: '18s · +300% Divine luck, +22% Shiny ✨ & +25% Mutation 🧬!'
    }
  ];

  function getChumById(id) {
    return CHUM_TIERS.find(c => c.id === id) || CHUM_TIERS[0];
  }

  // Humorous Fish-Inspired TMs (Reusable), HMs (Permanent Classics), and TRs (Single-Use Powerhouses)
  // slot: 0=Basic, 1=Elemental, 2=Support/Heal, 3=Ultimate
  const MOVE_DISCS = [
    // --- TMs (Tackle Machines · Reusable Forever) ---
    { id: 'TM01', cat: 'TM', slot: 1, name: 'Carp-et Bomb',            type: 'tide',   power: 1.32, kind: 'dmg',  cost: 90,  desc: 'Drops a flurry of overly dramatic floppy splashes.' },
    { id: 'TM02', cat: 'TM', slot: 1, name: 'Passive-Aggressive Bubble',type: 'tide',  power: 1.28, kind: 'dmg',  cost: 110, desc: 'Pops a bubble right in the foe\'s personal space.' },
    { id: 'TM03', cat: 'TM', slot: 1, name: 'Existential Glow',        type: 'lume',   power: 1.36, kind: 'dmg',  cost: 140, desc: 'Shines so bright the foe questions the food chain.' },
    { id: 'TM04', cat: 'TM', slot: 0, name: 'Wet Slap of Disappointment',type: 'junk', power: 1.26, kind: 'dmg',  cost: 120, desc: 'Leaves a soggy mark and mild emotional damage.' },
    { id: 'TM05', cat: 'TM', slot: 2, name: 'Spa Day Plankton',        type: 'tide',   power: 0.42, kind: 'heal', cost: 160, desc: 'Heal 42% HP & +25% ATK with artisanal algae.' },
    { id: 'TM06', cat: 'TM', slot: 1, name: 'Abyssal Side-Eye',        type: 'abyss',  power: 1.38, kind: 'dmg',  cost: 190, desc: 'Glares from the benthic gloom with crushing awkwardness.' },

    // --- HMs (Halibut Machines · Reusable Iconic Classics) ---
    { id: 'HM01', cat: 'HM', slot: 1, name: "Surf's Up, Nerd",         type: 'tide',   power: 1.46, kind: 'dmg',  cost: 260, desc: 'Rides a totally gnarly pixel wave over the foe.' },
    { id: 'HM02', cat: 'HM', slot: 1, name: 'Dive (Too Deep)',         type: 'abyss',  power: 1.48, kind: 'dmg',  cost: 320, desc: 'Vanishes into the trench and returns with weird pressure.' },
    { id: 'HM03', cat: 'HM', slot: 2, name: 'Flash (My Lantern)',      type: 'lume',   power: 0.46, kind: 'heal', cost: 350, desc: 'Blinds foe with 10,000 lumens; +46% HP & +30% ATK.' },
    { id: 'HM04', cat: 'HM', slot: 1, name: 'Whirlpool of Regret',     type: 'astral', power: 1.54, kind: 'dmg',  cost: 440, desc: 'Spins the opponent in a cosmic spin-cycle on delicate.' },

    // --- TRs (Trout Records · Single-Use Heavy Hitters) ---
    { id: 'TR01', cat: 'TR', slot: 3, name: 'Krill Issue',             type: 'lume',   power: 1.92, kind: 'ult',  cost: 150, desc: 'Tells the foe it\'s a krill issue & blasts them (CD 2).' },
    { id: 'TR02', cat: 'TR', slot: 3, name: 'Salmon-ella Slam',        type: 'abyss',  power: 1.98, kind: 'ult',  cost: 165, desc: 'Questionably fresh tackle with heavy impact (CD 2).' },
    { id: 'TR03', cat: 'TR', slot: 3, name: 'Bass Drop',               type: 'tide',   power: 2.02, kind: 'ult',  cost: 180, desc: 'Drops a subwoofer sea-bass shockwave across the tank (CD 2).' },
    { id: 'TR04', cat: 'TR', slot: 3, name: 'Cod Almighty',            type: 'astral', power: 2.10, kind: 'ult',  cost: 210, desc: 'Summons a booming celestial fish choir (CD 2).' },
    { id: 'TR05', cat: 'TR', slot: 3, name: 'Filet Mignon-ster',       type: 'junk',   power: 2.18, kind: 'ult',  cost: 240, desc: 'An absurdly bougie culinary bodyslam (CD 2).' }
  ];

  function getMoveDiscById(id) {
    if (!id) return null;
    return MOVE_DISCS.find(d => d.id === id) || null;
  }

  // 4 Sequential Unlockable Aquarium Decor Tiers
  const DECOR_TIERS = [
    { tier: 1, name: 'Tier 1 · Coastal Reef',    color: '#5ee39a', unlockCost: 0,    desc: 'Cozy natural reef basics to welcome your first fish.' },
    { tier: 2, name: 'Tier 2 · Sunken Harbor',   color: '#5cb8ff', unlockCost: 250,  desc: 'Salvaged maritime relics & cozy bubbling vents.' },
    { tier: 3, name: 'Tier 3 · Ancient Ruins',   color: '#c278ff', unlockCost: 850,  desc: 'Sunken stonework, galleon wrecks & Atlantean shrines.' },
    { tier: 4, name: 'Tier 4 · Abyssal Wonders', color: '#ffb347', unlockCost: 2400, desc: 'Luminous deep-sea marvels & mythic trench relics.' }
  ];

  // 20 Placeable Aquarium Decorations (5 per Tier)
  const DECORATIONS = [
    // Tier 1: Coastal Reef
    { id: 'kelp',         tier: 1, name: 'Swaying Kelp',        cost: 30,   bonus: '+4% Tank Coins',  bonusVal: 0.04, desc: 'Lush pixel seaweed that sways in the current.' },
    { id: 'coral',        tier: 1, name: 'Glowing Coral',       cost: 55,   bonus: '+6% Tank Coins',  bonusVal: 0.06, desc: 'Warm bioluminescent reef cluster.' },
    { id: 'anemone',      tier: 1, name: 'Pink Anemone',        cost: 70,   bonus: '+7% Tank Coins',  bonusVal: 0.07, desc: 'Wiggly sea flower fish love to nap near.' },
    { id: 'driftwood',    tier: 1, name: 'Driftwood Arch',      cost: 90,   bonus: '+8% Tank Coins',  bonusVal: 0.08, desc: 'Sun-bleached timber arch fish dart underneath.' },
    { id: 'shell_bed',    tier: 1, name: 'Giant Pearl Clam',    cost: 115,  bonus: '+9% Tank Coins',  bonusVal: 0.09, desc: 'Hinged sea-clam cradling a luminous pearl.' },

    // Tier 2: Sunken Harbor
    { id: 'anchor',       tier: 2, name: 'Sunken Anchor',       cost: 140,  bonus: '+10% Tank Coins', bonusVal: 0.10, desc: 'Barnacle-kissed iron anchor from an old brig.' },
    { id: 'vent',         tier: 2, name: 'Bubble Vent',         cost: 175,  bonus: '+12% Tank Coins', bonusVal: 0.12, desc: 'Emits a cozy stream of rising pixel bubbles.' },
    { id: 'chest',        tier: 2, name: 'Treasure Chest',      cost: 220,  bonus: '+14% Tank Coins', bonusVal: 0.14, desc: 'Cracked lid overflowing with shiny sand dollars.' },
    { id: 'barrel',       tier: 2, name: 'Barnacle Barrel',     cost: 260,  bonus: '+15% Tank Coins', bonusVal: 0.15, desc: 'Weathered oak cask encrusted with sea-shells.' },
    { id: 'lantern_post', tier: 2, name: 'Sunken Dock Lantern', cost: 310,  bonus: '+16% Tank Coins', bonusVal: 0.16, desc: 'Waterproof brass beacon casting a warm amber glow.' },

    // Tier 3: Ancient Ruins
    { id: 'moai',         tier: 3, name: 'Sunken Moai',         cost: 380,  bonus: '+18% Tank Coins', bonusVal: 0.18, desc: 'Stoic stone guardian covered in moss.' },
    { id: 'castle',       tier: 3, name: 'Ceramic Castle',      cost: 460,  bonus: '+20% Tank Coins', bonusVal: 0.20, desc: 'Classic miniature fortress with glowing windows.' },
    { id: 'pillar',       tier: 3, name: 'Atlantean Pillar',    cost: 540,  bonus: '+22% Tank Coins', bonusVal: 0.22, desc: 'Carved marble column etched with ancient runes.' },
    { id: 'shipwreck',    tier: 3, name: 'Mini Galleon Wreck',  cost: 650,  bonus: '+24% Tank Coins', bonusVal: 0.24, desc: 'Tilted pirate stern resting gently in the sand.' },
    { id: 'statue',       tier: 3, name: 'Trident Shrine',      cost: 780,  bonus: '+26% Tank Coins', bonusVal: 0.26, desc: 'Golden sea-king trident perched on a stone plinth.' },

    // Tier 4: Abyssal Wonders
    { id: 'geode',        tier: 4, name: 'Abyssal Geode',       cost: 950,  bonus: '+28% Tank Coins', bonusVal: 0.28, desc: 'Radiates soft violet crystal light across the sand.' },
    { id: 'sub',          tier: 4, name: 'Mini Submarine',      cost: 1200, bonus: '+32% Tank Coins', bonusVal: 0.32, desc: 'A tiny yellow explorer sub resting on the seabed.' },
    { id: 'biolume_tree', tier: 4, name: 'Biolume Coral Tree',  cost: 1550, bonus: '+36% Tank Coins', bonusVal: 0.36, desc: 'Towering neon canopy of glowing deep-sea coral.' },
    { id: 'portal',       tier: 4, name: 'Astral Trench Gate',  cost: 2100, bonus: '+42% Tank Coins', bonusVal: 0.42, desc: 'Humming starlight archway that emits cosmic bubbles.' },
    { id: 'crown_relic',  tier: 4, name: 'Leviathan Crown',     cost: 2900, bonus: '+50% Tank Coins', bonusVal: 0.50, desc: 'Mythic sunken crown pulsing with divine ocean energy.' }
  ];

  const TANK_THEMES = [
    { id: 'sand',     name: 'Warm Sand',       cost: 0,   sandTop: '#7a6448', sandBot: '#4d3d2b', bgTop: '#10314a', bgBot: '#081b2b' },
    { id: 'reef',     name: 'Biolume Reef',    cost: 120, sandTop: '#2f6a73', sandBot: '#193b47', bgTop: '#0d364d', bgBot: '#071b2e' },
    { id: 'basalt',   name: 'Volcanic Deep',   cost: 280, sandTop: '#353447', sandBot: '#1c1b29', bgTop: '#16132b', bgBot: '#090714' },
    { id: 'astral',   name: 'Hadal Starlight', cost: 550, sandTop: '#2b2452', sandBot: '#140f2e', bgTop: '#0c102e', bgBot: '#040614' }
  ];

  const SAILORS = [
    { id: 'barnaby', name: 'Capt. Barnaby', avatar: '🧔‍♂️', greeting: 'Ahoy! Got any oddities for my sea-journal?' },
    { id: 'maris',   name: 'Diver Maris',   avatar: '🤿',   greeting: 'Trading rare deep-sea specimens from my last dive!' },
    { id: 'pip',     name: 'Old Pip',       avatar: '🎩',   greeting: 'My aquarium needs fresh company. Care to swap?' },
    { id: 'lumi',    name: 'Biologist Lumi',avatar: '🔦',   greeting: 'Collecting glowing critters — happy to trade!' }
  ];

  function getSpeciesById(id) {
    return SPECIES.find(s => s.id === id);
  }

  function getUpgradeCost(upgId, currentLevel) {
    const u = UPGRADES.find(x => x.id === upgId);
    if (!u || currentLevel >= u.maxLevel) return Infinity;
    return Math.round(u.baseCost * Math.pow(u.costScale, currentLevel));
  }

  return {
    ZONES,
    TIER_ORDER,
    RARITIES,
    SPECIES,
    BOATS,
    UPGRADE_GROUPS,
    UPGRADES,
    SKILL_BRANCHES,
    SKILLS,
    MUTATIONS,
    CHUM_TIERS,
    TRAP_TIERS,
    MOVE_DISCS,
    DECOR_TIERS,
    DECORATIONS,
    TANK_THEMES,
    SAILORS,
    getSpeciesById,
    getBoatById,
    getMutationById,
    getChumById,
    getTrapById,
    getMoveDiscById,
    getUpgradeCost
  };
})();
