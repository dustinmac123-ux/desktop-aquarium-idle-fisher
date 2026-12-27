// ============================================================================
// Desktop Aquarium Idle-Fisher — Pixel Art Sprite Renderer
// Hand-crafted pixel grids cached to crisp offscreen canvases
// ============================================================================

window.SPRITES = (() => {
  const cache = new Map();

  // Helper to shift hex color for shiny variants
  function shiftToShiny(hex) {
    if (!hex || hex === '.') return hex;
    // Parse RGB
    const c = hex.replace('#', '');
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    // Shift toward luminous gold/iridescent pearl
    const nr = Math.min(255, Math.round(r * 0.65 + 110));
    const ng = Math.min(255, Math.round(g * 0.72 + 92));
    const nb = Math.min(255, Math.round(b * 0.55 + 45));
    return '#' + [nr, ng, nb].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function renderGrid(grid, palette, scale = 2, shiny = false) {
    const h = grid.length;
    const w = grid[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        let color = palette[ch];
        if (!color) continue;
        if (shiny && ch !== 'e' && ch !== 'k') {
          color = shiftToShiny(color);
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return canvas;
  }

  // Pixel art definitions for all 24 fish species (facing RIGHT by default)
  // 2 frames each (f0, f1) for lively fin/tail/tentacle motion
  const FISH_ART = {
    lantern_anchovy: {
      pal: { a: '#4f8db8', b: '#8ecae6', c: '#d8f3ff', g: '#7cf5ff', e: '#0b132b' },
      f0: [
        '.....aaaa.....',
        '..a.abbbbaa...',
        '.aaabbbbccbg..',
        'aaabbbbccebg..',
        '.aaabbbbccba..',
        '..a.abbbba....',
        '.....aaaa.....'
      ],
      f1: [
        '.....aaaa.....',
        '.a..abbbbaa...',
        '.aaabbbbccbg..',
        '..aabbbccebg..',
        '.aaabbbbccba..',
        '.a..abbbba....',
        '.....aaaa.....'
      ]
    },
    bubble_puffer: {
      pal: { a: '#d49a3a', b: '#f6d57a', c: '#fff4cc', s: '#ffe89c', e: '#1d1b26' },
      f0: [
        '....s..s....',
        '..s.aaaa.s..',
        '.a.abbbba...',
        'aaabbbcbba..',
        'aaabbcbeba..',
        '.a.abccba...',
        '..s.aaaa.s..',
        '....s..s....'
      ],
      f1: [
        '...s....s...',
        '..s.aaaa.s..',
        '..aabbbba...',
        '.aabbbcbba..',
        '.aabbcbeba..',
        '..aabccba...',
        '..s.aaaa.s..',
        '...s....s...'
      ]
    },
    glass_shrimp: {
      pal: { a: '#7edbd0', b: '#b8fff3', c: '#ffffff', g: '#ff9ec7', e: '#102030' },
      f0: [
        '.........c..',
        '.......cc...',
        '..aaabbbba..',
        '.aabbggbeba.',
        'a.a.a.a.a...',
        '............'
      ],
      f1: [
        '........c...',
        '.......cc...',
        '..aaabbbba..',
        '.aabbggbeba.',
        '.a.a.a.a.a..',
        '............'
      ]
    },
    moon_crab: {
      pal: { a: '#b84b3e', b: '#e87a5d', c: '#ffd9a8', e: '#18141c' },
      f0: [
        '.a........a.',
        'aa.bbbbbb.aa',
        '.abbbccbbba.',
        '.abbebbbeba.',
        '..bbbbbbbb..',
        '.a.a....a.a.',
        'a..a....a..a'
      ],
      f1: [
        'a..........a',
        'aa.bbbbbb.aa',
        '.abbbccbbba.',
        '.abbebbbeba.',
        '..bbbbbbbb..',
        'a..a....a..a',
        '.a..a..a..a.'
      ]
    },
    sunspot_jelly: {
      pal: { a: '#f0933c', b: '#ffcf6b', c: '#fff3b8', t: '#ff9a5a' },
      f0: [
        '...bbbbbb...',
        '.bbccccccbb.',
        'bbccbbbbccbb',
        'abbbbbbbbbba',
        '.a.t.tt.t.a.',
        '..t..tt..t..',
        '.t...t....t.',
        '..t.....t...'
      ],
      f1: [
        '...bbbbbb...',
        '.bbccccccbb.',
        'bbccbbbbccbb',
        'abbbbbbbbbba',
        '..t.t..t.t..',
        '.t..t..t..t.',
        '..t..t...t..',
        '...t....t...'
      ]
    },
    ribbon_eel: {
      pal: { a: '#1b6ca8', b: '#4de1ff', c: '#ffe866', e: '#0a1220' },
      f0: [
        '.....ccc.........',
        '....bbbbba.......',
        '..aabbbccbb....c.',
        '.abb...aabbb..cb.',
        'ab.......aabbbeb.',
        '...........aaaa..'
      ],
      f1: [
        '........ccc......',
        '..aa...bbbbba....',
        '.abbb.bbbccbb..c.',
        'ab..aab..aabbbcb.',
        '...........aabeb.',
        '............aaa..'
      ]
    },
    hatchetfish: {
      pal: { a: '#537391', b: '#9bbad6', c: '#e3f4ff', g: '#7cf5ff', e: '#0b1424' },
      f0: [
        '....aaaaaa..',
        '..aabbbbbba.',
        '.aabbbccbbeb',
        'aaabbbccbbba',
        '.a..abbbbba.',
        '....agbgba..',
        '.....gggg...'
      ],
      f1: [
        '....aaaaaa..',
        '.a.abbbbbba.',
        '.aabbbccbbeb',
        '..abbbccbbba',
        '.a..abbbbba.',
        '....agbgba..',
        '.....gggg...'
      ]
    },
    sea_angel: {
      pal: { a: '#d66ba0', b: '#ff96d5', c: '#ffd6ef', g: '#ff5277' },
      f0: [
        '.....b.b.....',
        '....bbbbb....',
        '.bb.bbgbb.bb.',
        'bbbbbcgcbbbbb',
        '.bb.bbgbb.bb.',
        '....bbbbb....',
        '.....bbb.....',
        '......b......'
      ],
      f1: [
        '.....b.b.....',
        '..b.bbbbb.b..',
        '.bbbbbgbbbbb.',
        '..bbbcgcbbb..',
        '....bbgbb....',
        '....bbbbb....',
        '.....bbb.....',
        '......b......'
      ]
    },
    barreleye: {
      pal: { a: '#2b3e52', b: '#4c6b85', c: '#9ff5ff', g: '#7cff6b', e: '#0c2414' },
      f0: [
        '......cccc...',
        '....ccgbgcc..',
        '..aabbbbbcca.',
        '.aaabbbbbbba.',
        'aaabbbbbbbba.',
        '.aaabbbbbba..',
        '...aaaaaaa...'
      ],
      f1: [
        '......cccc...',
        '....ccgbgcc..',
        '.a.abbbbbcca.',
        '.aaabbbbbbba.',
        '..aabbbbbbba.',
        '.aaabbbbbba..',
        '...aaaaaaa...'
      ]
    },
    dumbo_octopus: {
      pal: { a: '#d96b96', b: '#ffa1c5', c: '#ffd9e8', e: '#211320' },
      f0: [
        '....bbbb....',
        '.bb.bccb.bb.',
        'bbbbbbbbbbbb',
        '..bbebbebb..',
        '..bbbbbbbb..',
        '.baabbbbaab.',
        '.b..b..b..b.'
      ],
      f1: [
        '..b.bbbb.b..',
        '.bbbbccbbbb.',
        '..bbbbbbbb..',
        '..bbebbebb..',
        '..bbbbbbbb..',
        '.b.abbbba.b.',
        '..b.b..b.b..'
      ]
    },
    vampire_squid: {
      pal: { a: '#6e1635', b: '#b82552', c: '#ff5277', g: '#7cf5ff', e: '#7cf5ff' },
      f0: [
        '....aaaa....',
        '..aabbbbaa..',
        '.abbbccbbba.',
        '.abebbbbeha.',
        'aabbbbbbbbaa',
        'a.b.b..b.b.a',
        'g..g....g..g'
      ],
      f1: [
        '....aaaa....',
        '..aabbbbaa..',
        '.abbbccbbba.',
        '.abebbbbeha.',
        'aabbbbbbbbaa',
        '.a.b.bb.b.a.',
        '.g..g..g..g.'
      ]
    },
    oarfish_fry: {
      pal: { a: '#9fb8cc', b: '#d8eeff', c: '#ffffff', r: '#ff4d6d', e: '#101828' },
      f0: [
        '.............r.r.',
        '............rrrb.',
        '..rrrrrrrr..bbeb.',
        'aabbbbbbbbccbbba.',
        '.aabbbbbbbbccba..',
        '....aaaaaaaa.....'
      ],
      f1: [
        '............r.r..',
        '............rrrb.',
        '...rrrrrrr..bbeb.',
        '.abbbbbbbbccbbba.',
        'aaabbbbbbbbccba..',
        '....aaaaaaaa.....'
      ]
    },
    blobfish: {
      pal: { a: '#c77c8f', b: '#f2a7b8', c: '#ffd6df', e: '#2b1822' },
      f0: [
        '....bbbbbb...',
        '..bbccccccbb.',
        '.bbccbbbbbebb',
        'aabbbbbbbbccb',
        'aabbbbbbbccbb',
        '.aaabbbbbbbb.',
        '...aaaaaaaa..'
      ],
      f1: [
        '....bbbbbb...',
        '..bbccccccbb.',
        '.bbccbbbbbebb',
        '.abbbbbbbbccb',
        'aaabbbbbbccbb',
        '.aaabbbbbbbb.',
        '...aaaaaaaa..'
      ]
    },
    giant_isopod: {
      pal: { a: '#5e6b85', b: '#94a3bf', c: '#c9d6ed', e: '#181c2b' },
      f0: [
        '...cccccccc...',
        '.bbcbcbcbcbba.',
        'abcbcbcbcbcbeb',
        'abbbbbbbbbbbba',
        '.a.a.a.a.a.a..',
        '..............'
      ],
      f1: [
        '...cccccccc...',
        '.bbcbcbcbcbba.',
        'abcbcbcbcbcbeb',
        'abbbbbbbbbbbba',
        '..a.a.a.a.a.a.',
        '..............'
      ]
    },
    fangtooth: {
      pal: { a: '#2e2445', b: '#524278', c: '#8c75b8', t: '#ffffff', e: '#ffd166' },
      f0: [
        '....aaaaaa...',
        '..aabbbbbba..',
        '.aabbbccbbeb.',
        'aaabbbbbbbbt.',
        '.aabbbbbbbbt.',
        '..aabbbbbbtt.',
        '....aaaaaa...'
      ],
      f1: [
        '....aaaaaa...',
        '.a.abbbbbba..',
        '.aabbbccbbeb.',
        '..abbbbbbbbt.',
        '.aabbbbbbbbt.',
        '.a.abbbbbbtt.',
        '....aaaaaa...'
      ]
    },
    anglerfish: {
      pal: { a: '#3d243b', b: '#6e3d66', c: '#9e5d92', g: '#fff066', t: '#ffffff', e: '#a8f9ff' },
      f0: [
        '..........gg..',
        '........gg..g.',
        '....aaaa..g...',
        '..aabbbbaa....',
        '.aabbbccbbeb..',
        'aaabbbbbbbbt..',
        '.aabbbbbbbbt..',
        '...aaaaaaa....'
      ],
      f1: [
        '.........gg...',
        '........g..g..',
        '....aaaa..g...',
        '.a.abbbbaa....',
        '.aabbbccbbeb..',
        '..abbbbbbbbt..',
        '.aabbbbbbbbt..',
        '...aaaaaaa....'
      ]
    },
    pelican_eel: {
      pal: { a: '#1c1830', b: '#3b3361', c: '#7a6cb0', g: '#ff70c8', e: '#ffe66d' },
      f0: [
        '............aaa..',
        '...........abbeb.',
        'g..aa.....abbbba.',
        '.ga..aaaaabbbcca.',
        '......aaaabbbba..',
        '..........aaaa...'
      ],
      f1: [
        '............aaa..',
        '...........abbeb.',
        '.g.aa.....abbbba.',
        'g.a..aaaaabbbcca.',
        '......aaaabbbba..',
        '..........aaaa...'
      ]
    },
    ghost_shark: {
      pal: { a: '#4d6f8a', b: '#87b8d9', c: '#d1f2ff', g: '#9bf6ff', e: '#0c1b29' },
      f0: [
        '.......aa........',
        '......abba.......',
        '..aaabbbbccaa....',
        'aaabbbgbbgbbeb...',
        '..aaabbbbbbbbba..',
        '.....aa...aaa....'
      ],
      f1: [
        '.......aa........',
        '......abba.......',
        '.aaaabbbbccaa....',
        '..abbbgbbgbbeb...',
        '.aaaabbbbbbbbba..',
        '.....aa...aaa....'
      ]
    },
    comb_jelly: {
      pal: { a: '#247ba0', b: '#5effea', c: '#d4fff9', r: '#ff70c8', y: '#ffe66d' },
      f0: [
        '....bbbb....',
        '..bbccccbb..',
        '.bbrbybbrbb.',
        'bbccbbbbccbb',
        '.bbybrbbybb.',
        '..bbccccbb..',
        '....b..b....'
      ],
      f1: [
        '....bbbb....',
        '..bbccccbb..',
        '.bbybrbbybb.',
        'bbccbbbbccbb',
        '.bbrbybbrbb.',
        '..bbccccbb..',
        '...b....b...'
      ]
    },
    void_axolotl: {
      pal: { a: '#40266e', b: '#794cc4', c: '#c4a1ff', g: '#ff85f7', e: '#100824' },
      f0: [
        '.........g.g..',
        '........ggbgg.',
        '..aaabbbbbbeb.',
        'aaabbbcccbbcb.',
        '..aaabbbbbbb..',
        '....a.....a...'
      ],
      f1: [
        '........g.g...',
        '........ggbgg.',
        '.aaaabbbbbbeb.',
        '..abbbcccbbcb.',
        '.aaaabbbbbbb..',
        '...a.......a..'
      ]
    },
    biolume_nautilus: {
      pal: { a: '#5e4326', b: '#b88342', c: '#ffe066', g: '#fff5b8', e: '#181420' },
      f0: [
        '....bbbb....',
        '..bbgccgbb..',
        '.bbgcbbcgbb.',
        '.bbgbbbbebbb',
        '..bbbbbbbbb.',
        '....aaaa..b.'
      ],
      f1: [
        '....bbbb....',
        '..bbgccgbb..',
        '.bbgcbbcgbb.',
        '.bbgbbbbebb.',
        '..bbbbbbbbbb',
        '....aaaa...b'
      ]
    },
    sea_dragon: {
      pal: { a: '#1b6b63', b: '#35c4b0', c: '#9effe8', g: '#ffe870', e: '#0a1f1c' },
      f0: [
        '...g...g....cc..',
        '..b.b.b.b..bbeb.',
        '.abbbbbbbbbbcca.',
        'a.b.b.b..aabba..',
        '..g...g.........'
      ],
      f1: [
        '..g...g.....cc..',
        '..b.b.b.b..bbeb.',
        '.abbbbbbbbbbcca.',
        '.ab.b.b..aabba..',
        '...g...g........'
      ]
    },
    coelacanth: {
      pal: { a: '#1c3566', b: '#3b67b8', c: '#8ab8ff', g: '#e0f0ff', e: '#081024' },
      f0: [
        '......aaa.......',
        '...aaabbbbaaa...',
        '.aaabbgbbgbbba..',
        'aaabbbgbbgbbbeb.',
        'aaabbbbbbbbbbba.',
        '.aaabbgbbgbbba..',
        '....aaa..aaa....'
      ],
      f1: [
        '......aaa.......',
        '..aaaabbbbaaa...',
        '.aaabbgbbgbbba..',
        '..abbbgbbgbbbeb.',
        '..abbbbbbbbbbba.',
        '.aaabbgbbgbbba..',
        '...aaa....aaa...'
      ]
    },
    glass_leviathan: {
      pal: { a: '#2b8a99', b: '#80ffe8', c: '#e0fff9', g: '#c480ff' },
      f0: [
        '.....bbbbbb.....',
        '...bbccccccbb...',
        '..bcbbgbbgbbcb..',
        '.bbccbbbbbbccbb.',
        'abbbbbbbbbbbbbba',
        '.a.b.g.bb.g.b.a.',
        '..b..g.bb.g..b..',
        '.b...b....b...b.',
        '..g..........g..'
      ],
      f1: [
        '.....bbbbbb.....',
        '...bbccccccbb...',
        '..bcbbgbbgbbcb..',
        '.bbccbbbbbbccbb.',
        'abbbbbbbbbbbbbba',
        '..b.g.b..b.g.b..',
        '.b..g.b..b.g..b.',
        '..b..b....b..b..',
        '...g........g...'
      ]
    },

    // --- NEW TRASH ITEMS (8) ---
    rusty_boot: {
      pal: { a: '#4f3322', b: '#7a5238', c: '#9e6f4d', m: '#3c7a57' },
      f0: [
        '..bbbb....',
        '..bmmb....',
        '..bbbb....',
        '..bcccbb..',
        '.abbbbbba.',
        '.aaaaaaaa.'
      ],
      f1: [
        '...bbbb...',
        '..bmmb....',
        '..bbbb....',
        '..bcccbb..',
        '.abbbbbba.',
        '.aaaaaaaa.'
      ]
    },
    tin_can: {
      pal: { a: '#52606d', b: '#8b9aa8', c: '#cbd2d9', r: '#b85c38' },
      f0: [
        '..cccccc..',
        '.abbbbbba.',
        '.abrrbbba.',
        '.abbbbbba.',
        '.abbbrcba.',
        '..aaaaaa..'
      ],
      f1: [
        '..cccccc..',
        '.abbbbbba.',
        '.abrrbbba.',
        '.abbbbbba.',
        '.abbrcbba.',
        '..aaaaaa..'
      ]
    },
    broken_compass: {
      pal: { a: '#6b4e23', b: '#b88b4a', c: '#e3f2fd', r: '#e05252' },
      f0: [
        '...bbbb...',
        '.bbccccbb.',
        'bcccrcccb.',
        'bcccrcbcb.',
        '.bbccccbb.',
        '...aaaa...'
      ],
      f1: [
        '...bbbb...',
        '.bbccccbb.',
        'bccccrccb.',
        'bcccrbbcb.',
        '.bbccccbb.',
        '...aaaa...'
      ]
    },
    glass_bottle: {
      pal: { a: '#2b6e63', b: '#52b8a8', c: '#b8fff3', p: '#e8d8b0' },
      f0: [
        '........bb',
        '......bbcb',
        '.abbbbbb..',
        'abppbbbba.',
        'abppbbbba.',
        '.aaaaaaa..'
      ],
      f1: [
        '.......bb.',
        '......bbcb',
        '.abbbbbb..',
        'abppbbbba.',
        'abppbbbba.',
        '.aaaaaaa..'
      ]
    },
    sunken_porthole: {
      pal: { a: '#594225', b: '#9c773e', c: '#385a7c', g: '#7cb5e0' },
      f0: [
        '..bbbbbb..',
        '.bbccccbb.',
        'bbcgccccbb',
        'bbccccccbb',
        '.bbccccbb.',
        '..aaaaaa..'
      ],
      f1: [
        '..bbbbbb..',
        '.bbccccbb.',
        'bbccgcccbb',
        'bbccccccbb',
        '.bbccccbb.',
        '..aaaaaa..'
      ]
    },
    tangled_buoy: {
      pal: { a: '#7a2828', b: '#c94a4a', c: '#e8e8e8', m: '#3b8c5a' },
      f0: [
        '....cc....',
        '...bbbb...',
        '..bccccb..',
        '..bmbbmb..',
        '...aaaa...',
        '....mm....'
      ],
      f1: [
        '....cc....',
        '...bbbb...',
        '..bccccb..',
        '..bmbbmb..',
        '...aaaa...',
        '...m..m...'
      ]
    },
    abyssal_gear: {
      pal: { a: '#4a3d28', b: '#8c734b', c: '#c9ad78' },
      f0: [
        '...bb.bb..',
        '.bbccccbb.',
        'bbcc..ccbb',
        'bbcc..ccbb',
        '.bbccccbb.',
        '..bb.bb...'
      ],
      f1: [
        '..bb.bb...',
        '.bbccccbb.',
        'bbcc..ccbb',
        'bbcc..ccbb',
        '.bbccccbb.',
        '...bb.bb..'
      ]
    },
    pressure_gauge: {
      pal: { a: '#3d4754', b: '#6c7a8c', c: '#e0ecf5', r: '#ff5c5c' },
      f0: [
        '..bbbbbb..',
        '.bbccccbb.',
        'bbccrrccbb',
        'bbccrcccbb',
        '.bbccccbb.',
        '...aaaa...'
      ],
      f1: [
        '..bbbbbb..',
        '.bbccccbb.',
        'bbcccrccbb',
        'bbccrcccbb',
        '.bbccccbb.',
        '...aaaa...'
      ]
    },

    // --- NEW SHALLOWS (4) ---
    leafy_seahorse: {
      pal: { a: '#1e6e4b', b: '#47c485', c: '#9effc7', e: '#0c2419' },
      f0: [
        '.....ccc..',
        '....bbebb.',
        '...abbbcc.',
        '..cabba...',
        '...abbba..',
        '....abba..',
        '...ab.a...',
        '....aa....'
      ],
      f1: [
        '....ccc...',
        '....bbebb.',
        '...abbbcc.',
        '.c.abba...',
        '...abbba..',
        '....abba..',
        '....aba...',
        '...aa.....'
      ]
    },
    peacock_mantis: {
      pal: { a: '#247ba0', b: '#47e39c', c: '#ff70c8', g: '#ffe57f', e: '#141024' },
      f0: [
        '..........gg.',
        '..ccbbbbbbeb.',
        'aacbggggbbcb.',
        '.aabbbbbbbb..',
        '..c.c.c.c.c..'
      ],
      f1: [
        '.........gg..',
        '..ccbbbbbbeb.',
        '.acbggggbbcb.',
        '.aabbbbbbbb..',
        '...c.c.c.c.c.'
      ]
    },
    golden_koi: {
      pal: { a: '#c96a12', b: '#ffb347', c: '#fff0a8', r: '#ff4d4d', e: '#211408' },
      f0: [
        '.....cccc......',
        '..c.abbbbaaa...',
        '.ccabbbbrbbeb..',
        'cccabbbbrbbbba.',
        '.ccabbbbbbbba..',
        '..c..aaaaaa....'
      ],
      f1: [
        '.....cccc......',
        '.c..abbbbaaa...',
        '.ccabbbbrbbeb..',
        '..cabbbbrbbbba.',
        '.ccabbbbbbbba..',
        '.c...aaaaaa....'
      ]
    },
    celestial_manta: {
      pal: { a: '#6e329c', b: '#ff70e0', c: '#ffd9f7', g: '#ffe878', e: '#1a0a29' },
      f0: [
        '......cc......',
        '....ccbbcc....',
        '..ccbbgbbbcc..',
        'ggbbbbbbbbbeb.',
        '..ccbbgbbbcc..',
        '....ccbbcc....',
        '......cc......'
      ],
      f1: [
        '.....cc.......',
        '....ccbbcc....',
        '...cbbgbbbc...',
        'ggbbbbbbbbbeb.',
        '...cbbgbbbc...',
        '....ccbbcc....',
        '.....cc.......'
      ]
    },

    // --- NEW TWILIGHT (4) ---
    lantern_squid: {
      pal: { a: '#284b8c', b: '#5c9eff', c: '#b8e0ff', g: '#70f8ff', e: '#0a1429' },
      f0: [
        '.....aaaa....',
        '...aabbbbaa..',
        'g.aagbbgbbeb.',
        '.gaabbbbbbb..',
        'g.aagbbgbbba.',
        '.....aaaa....'
      ],
      f1: [
        '.....aaaa....',
        '...aabbbbaa..',
        '.gaagbbgbbeb.',
        'g.aabbbbbbb..',
        '.gaagbbgbbba.',
        '.....aaaa....'
      ]
    },
    sunfish_mola: {
      pal: { a: '#537391', b: '#94b8d6', c: '#d8eeff', e: '#101d2b' },
      f0: [
        '....aa.....',
        '...abba....',
        '..abbbba...',
        '.abbbccbeb.',
        '.abbbccbba.',
        '..abbbba...',
        '...abba....',
        '....aa.....'
      ],
      f1: [
        '...aa......',
        '...abba....',
        '..abbbba...',
        '.abbbccbeb.',
        '.abbbccbba.',
        '..abbbba...',
        '...abba....',
        '...aa......'
      ]
    },
    crystal_nautilus: {
      pal: { a: '#8c5319', b: '#ffb347', c: '#fff0b8', g: '#7cf5ff', e: '#1f1208' },
      f0: [
        '....bbbb....',
        '..bbgccgbb..',
        'g.bbgcbbeb..',
        '.gbbbbbbbba.',
        'g.bbgccgba..',
        '....aaaa....'
      ],
      f1: [
        '....bbbb....',
        '..bbgccgbb..',
        '.gbbgcbbeb..',
        'g.bbbbbbbba.',
        '.gbbgccgba..',
        '....aaaa....'
      ]
    },
    astral_whale: {
      pal: { a: '#3d1c6e', b: '#9652e8', c: '#ff96eb', g: '#fff08a', e: '#100624' },
      f0: [
        '......cccc......',
        '..cc.abbbbaaa...',
        '.ccabbbgbbgbbba.',
        'ccabbbbbbbbbbbeb',
        '.ccabbbccbbbbbba',
        '....aaaaaaaaaa..'
      ],
      f1: [
        '......cccc......',
        '.cc..abbbbaaa...',
        '.ccabbbgbbgbbba.',
        '..abbbbbbbbbbbeb',
        '.ccabbbccbbbbbba',
        '....aaaaaaaaaa..'
      ]
    },

    // --- NEW MIDNIGHT (4) ---
    black_dragonfish: {
      pal: { a: '#1c1824', b: '#3b334a', c: '#6e6087', g: '#ff4d6d', e: '#ffe57f' },
      f0: [
        '..aa..aaaaaaa...',
        'aaabbbbbbbbbeb..',
        '..aaabbbbbbbba..',
        '...........gg...',
        '............g...'
      ],
      f1: [
        '.aaa..aaaaaaa...',
        '..abbbbbbbbbeb..',
        '.aaaabbbbbbbba..',
        '..........gg....',
        '...........g....'
      ]
    },
    frilled_shark: {
      pal: { a: '#2e3b52', b: '#52688c', c: '#94b0d6', r: '#d95b7a', e: '#ffe57f' },
      f0: [
        '....aa...........',
        '..aabbbbaaa......',
        'aaabbbbbbbrrbbeb.',
        '..aaabbbbbrrbbba.',
        '.....aaaa........'
      ],
      f1: [
        '....aa...........',
        '.aaabbbbaaa......',
        '..abbbbbbbrrbbeb.',
        '.aaaabbbbbrrbbba.',
        '.....aaaa........'
      ]
    },
    abyssal_kraken: {
      pal: { a: '#8c2d19', b: '#e86a35', c: '#ffb347', g: '#fff08a', e: '#1f0b06' },
      f0: [
        '....bbbb....',
        '..bbccccbb..',
        '.bbccbbccbb.',
        '.bbebbbbeha.',
        'aabbbbbbbbaa',
        'c.b.b..b.b.c',
        'g..c....c..g'
      ],
      f1: [
        '....bbbb....',
        '..bbccccbb..',
        '.bbccbbccbb.',
        '.bbebbbbeha.',
        'aabbbbbbbbaa',
        '.c.b.bb.b.c.',
        '.g..c..c..g.'
      ]
    },
    eclipse_serpent: {
      pal: { a: '#1a0c2e', b: '#6e28b8', c: '#ff70e0', g: '#ffd166', e: '#fff5b8' },
      f0: [
        '......ggg.......',
        '..cc.abbbba..gg.',
        'ccabbbccbbba.ge.',
        '.aab.....abbbgg.',
        '...........aaa..'
      ],
      f1: [
        '.....ggg........',
        '.cc..abbbba..gg.',
        '.cabbbccbbba.ge.',
        'aaab.....abbbgg.',
        '...........aaa..'
      ]
    },

    // --- NEW HADAL (4) ---
    snailfish: {
      pal: { a: '#c77c96', b: '#ffb3cc', c: '#ffe3ed', e: '#241018' },
      f0: [
        '.....bbbbb..',
        '...bbccccbb.',
        'aaabbbbbbeb.',
        '.aabbbbbbb..',
        '....aaaaa...'
      ],
      f1: [
        '.....bbbbb..',
        '...bbccccbb.',
        '.aabbbbbbeb.',
        'aaabbbbbbb..',
        '....aaaaa...'
      ]
    },
    sea_pig: {
      pal: { a: '#b86882', b: '#ffadc2', c: '#ffe0e8', e: '#29121a' },
      f0: [
        '...bbbbbb...',
        '.bbccccccbb.',
        'bbbbbbbbbbeb',
        '.bbbbbbbbbb.',
        '..a.a..a.a..'
      ],
      f1: [
        '...bbbbbb...',
        '.bbccccccbb.',
        'bbbbbbbbbbeb',
        '.bbbbbbbbbb.',
        '.a..a..a..a.'
      ]
    },
    phantom_jelly: {
      pal: { a: '#4a1c7a', b: '#a855f7', c: '#e9c4ff', g: '#ff70e0' },
      f0: [
        '....bbbbbb....',
        '..bbccccccbb..',
        '.bbccbbbbccbb.',
        'aabbbbbbbbbbaa',
        '.a.b.b..b.b.a.',
        '..b..g..g..b..',
        '.b...g..g...b.',
        '..g........g..'
      ],
      f1: [
        '....bbbbbb....',
        '..bbccccccbb..',
        '.bbccbbbbccbb.',
        'aabbbbbbbbbbaa',
        '..a.b.bb.b.a..',
        '.b..g.bb.g..b.',
        '..b..g..g..b..',
        '...g......g...'
      ]
    },
    cosmic_leviathan: {
      pal: { a: '#3b1578', b: '#ff70e0', c: '#80ffe8', g: '#ffe878', e: '#ffffff' },
      f0: [
        '......gggg......',
        '..cc.abbbbaaa...',
        '.ccabbbgbbgbbeb.',
        'cccabbbcbbcbbbca',
        '.ccabbbgbbgbbba.',
        '..c..aaaaaaaa...'
      ],
      f1: [
        '.....gggg.......',
        '.cc..abbbbaaa...',
        '.ccabbbgbbgbbeb.',
        '..cabbbcbbcbbbca',
        '.ccabbbgbbgbbba.',
        '.c...aaaaaaaa...'
      ]
    },

    // --- 12 BOTTOM DWELLERS (Crabs, Lobsters, Starfish, Urchins, etc.) ---
    hermit_crab: {
      pal: { a: '#7a4b2b', b: '#c4834b', c: '#f2d0a4', r: '#ff6b54', e: '#1c1414' },
      f0: [
        '...bbbb.....',
        '..bbccbb....',
        '.abbcbbbrr..',
        'aabbbbbrebr.',
        '.aaaaaar.r..',
        '.......r..r.'
      ],
      f1: [
        '...bbbb.....',
        '..bbccbb....',
        '.abbcbbbrr..',
        'aabbbbbrebr.',
        '.aaaaa.r.r..',
        '........r.r.'
      ]
    },
    red_starfish: {
      pal: { a: '#9e2424', b: '#e84848', c: '#ff9696', g: '#ffd166' },
      f0: [
        '.....bb.....',
        '....bccb....',
        'bb.bbggbb.bb',
        '.bbbbccbbbb.',
        '...bbbbbb...',
        '..bb....bb..',
        '.a........a.'
      ],
      f1: [
        '.....bb.....',
        '....bccb....',
        '.b.bbggbb.b.',
        'bbbbbccbbbbb',
        '...bbbbbb...',
        '..bb....bb..',
        '..a......a..'
      ]
    },
    sea_urchin: {
      pal: { a: '#3b1659', b: '#7c32b8', c: '#c278ff', g: '#ffe57f' },
      f0: [
        '.c..c..c..c.',
        '..c.bbbb.c..',
        'c.bbgbbgbb.c',
        '..bbbbbbbb..',
        'c.abbbbbba.c',
        '..c.aaaa.c..',
        '.c..c..c..c.'
      ],
      f1: [
        '..c..c..c...',
        '.c..bbbb..c.',
        'c.bbgbbgbb.c',
        '..bbbbbbbb..',
        'c.abbbbbba.c',
        '.c..aaaa..c.',
        '..c..c..c...'
      ]
    },
    sand_dollar: {
      pal: { a: '#8c7a5e', b: '#d4c2a1', c: '#fff5e0', g: '#ffe57f' },
      f0: [
        '...bbbbbb...',
        '.bbccggccbb.',
        'bbcgbbbbgcbb',
        'bbcbbggbbcbb',
        'bbcgbbbbgcbb',
        '.bbccccccbb.',
        '...aaaaaa...'
      ],
      f1: [
        '...bbbbbb...',
        '.bbccggccbb.',
        'bbcbbggbbcbb',
        'bbcgbbbbgcbb',
        'bbcbbggbbcbb',
        '.bbccccccbb.',
        '...aaaaaa...'
      ]
    },
    blue_lobster: {
      pal: { a: '#163b7a', b: '#2b78e4', c: '#7cc8ff', g: '#ffe57f', e: '#0a1429' },
      f0: [
        '..........cc.',
        '..aaabbbbccbb',
        'aaabbbcccbbeb',
        '..aaabbbbccbb',
        '....a.a.a..cc'
      ],
      f1: [
        '.........cc..',
        '.aaaabbbbccbb',
        '..abbbcccbbeb',
        '.aaaabbbbccbb',
        '...a.a.a..cc.'
      ]
    },
    brittle_star: {
      pal: { a: '#166e66', b: '#32d9c8', c: '#a8fff6', g: '#ff70e0' },
      f0: [
        'c....c....c',
        '.b...b...b.',
        '..bbgggbb..',
        'c.bbcccbb.c',
        '..bb...bb..',
        '.b.......b.',
        'c.........c'
      ],
      f1: [
        '.c...c...c.',
        '..b..b..b..',
        'c.bbgggbb.c',
        '..bbcccbb..',
        '..bb...bb..',
        '.b.......b.',
        '.c.......c.'
      ]
    },
    spider_crab: {
      pal: { a: '#8c331f', b: '#e06444', c: '#ffa68a', e: '#1c1010' },
      f0: [
        '....bbbb....',
        '...bbccbb...',
        '..bbebbebb..',
        '.a.bbbbbb.a.',
        'a..a....a..a',
        'a.a......a.a',
        'a..........a'
      ],
      f1: [
        '....bbbb....',
        '...bbccbb...',
        '..bbebbebb..',
        '.a.bbbbbb.a.',
        'a.a......a.a',
        'a..a....a..a',
        '.a........a.'
      ]
    },
    king_lobster: {
      pal: { a: '#6e1645', b: '#d9388a', c: '#ff96d5', g: '#ffd166', e: '#1a0814' },
      f0: [
        '.........gg..',
        '..aaabbbbggb.',
        'aaabbbcccbbeb',
        '..aaabbbbggb.',
        '....g.g.g..gg'
      ],
      f1: [
        '........gg...',
        '.aaaabbbbggb.',
        '..abbbcccbbeb',
        '.aaaabbbbggb.',
        '...g.g.g..gg.'
      ]
    },
    horseshoe_crab: {
      pal: { a: '#3d4f5c', b: '#6c8596', c: '#a8c2d4', g: '#7cf5ff', e: '#101820' },
      f0: [
        '.....bbbbbb..',
        '....bbccccbb.',
        'aaaabbbgbbebb',
        '....bbccccbb.',
        '.....aaaaaa..'
      ],
      f1: [
        '.....bbbbbb..',
        '....bbccccbb.',
        '.aaabbbgbbebb',
        '....bbccccbb.',
        '.....aaaaaa..'
      ]
    },
    yeti_crab: {
      pal: { a: '#9fb8cc', b: '#d8eeff', c: '#ffffff', g: '#7cf5ff', e: '#1a2433' },
      f0: [
        'cc........cc',
        'ccc.bbbb.ccc',
        '.ccbbccbbcc.',
        '..bbebbebb..',
        '..bbbbbbbb..',
        '.a.a....a.a.'
      ],
      f1: [
        '.cc......cc.',
        'ccc.bbbb.ccc',
        '.ccbbccbbcc.',
        '..bbebbebb..',
        '..bbbbbbbb..',
        'a..a....a..a'
      ]
    },
    abyssal_king_crab: {
      pal: { a: '#1c1824', b: '#3d334d', c: '#7a6894', g: '#ffb347', e: '#ff5252' },
      f0: [
        'g..g.gg.g..g',
        'gg.bbbbbb.gg',
        '.gbbgbbgbbg.',
        '.bbebbbbebb.',
        '..bbbbbbbb..',
        '.g.a....a.g.',
        'a..g....g..a'
      ],
      f1: [
        '.g.g.gg.g.g.',
        'gg.bbbbbb.gg',
        '.gbbgbbgbbg.',
        '.bbebbbbebb.',
        '..bbbbbbbb..',
        'g..a....a..g',
        '.a.g....g.a.'
      ]
    },
    astral_starfish: {
      pal: { a: '#4a1578', b: '#c252e8', c: '#ff96eb', g: '#ffe878', s: '#80ffe8' },
      f0: [
        '.....gg.....',
        '....bccb....',
        'gs.bbggbb.sg',
        '.bbbbssbbbb.',
        '...bbbbbb...',
        '..bb....bb..',
        '.g........g.'
      ],
      f1: [
        '.....gg.....',
        '....bccb....',
        '.g.bbggbb.g.',
        'sbbbbssbbbbs',
        '...bbbbbb...',
        '..bb....bb..',
        '..g......g..'
      ]
    }
  };

  // 10 Hand-Crafted Pixel-Art Boats (facing RIGHT)
  const BOATS_ART = {
    trawler: {
      pal: { w: '#8c5332', d: '#59311c', r: '#d94e4e', c: '#f2e8cf', g: '#ffe57f', m: '#9eb3c2', k: '#2d3a4b' },
      grid: [
        '..........m.........',
        '..........m.........',
        '......kk..m...g.....',
        '......kk..m..ggg....',
        '.....cccccm...g.....',
        '.....ckkccm.........',
        '.....cccccm.........',
        '..rrrrrrrrrrrrrrrr..',
        '.rwwwwwwwwwwwwwwwwr.',
        '..dwwwwwwwwwwwwwwd..',
        '...dddddddddddddd...'
      ]
    },
    sampan: {
      pal: { w: '#b88b4a', d: '#7a5724', b: '#e0c082', g: '#a8ffcf', m: '#5c4018', r: '#d9534f' },
      grid: [
        '....................',
        '....................',
        '.....bbbbbb.........',
        '....bwwwwwwb...g....',
        '....bmmmmmmb..ggg...',
        '....bwwwwwwb...g....',
        '..rrrrrrrrrrrrrr....',
        '.bwwwwwwwwwwwwwwwwb.',
        '..dwwwwwwwwwwwwwwd..',
        '...dddddddddddddd...'
      ]
    },
    skiff: {
      pal: { w: '#e6f2fa', d: '#9fb8cc', t: '#2ec4b6', k: '#1c3b57', g: '#7cf5ff', m: '#cbd2d9' },
      grid: [
        '...........m........',
        '...........m..g.....',
        '......wwww.m.ggg....',
        '......wkkw.m..g.....',
        '......wwww.m........',
        '..tttttttttttttttt..',
        '.twwwwwwwwwwwwwwwwt.',
        '..dwwwwwwwwwwwwwwd..',
        '...dddddddddddddd...'
      ]
    },
    steamboat: {
      pal: { w: '#c98a32', d: '#7a4d12', b: '#f5c542', k: '#2b2d42', r: '#d94e4e', c: '#f5f0e1', g: '#ffe57f' },
      grid: [
        '.....kk..kk.........',
        '.....bb..bb.........',
        '.....kk..kk....g....',
        '....cccccccc..ggg...',
        '....ckkcckkc...g....',
        '...rrrrrrrrrrrrrr...',
        '..bwwwwwwwwwwwwwwb..',
        '.dwwwwwwrrrwwwwwwwd.',
        '..ddddddrrrddddddd..'
      ]
    },
    longship: {
      pal: { w: '#7a4829', d: '#4a2b18', r: '#d93838', c: '#f5f0e1', g: '#ffb347', s: '#cbd2d9' },
      grid: [
        '........r.c.r.......',
        '.......rrcccrr......',
        '.......rrcccrr....g.',
        '.......rrcccrr...gg.',
        '........r.c.r...gg..',
        '..........w.....g...',
        '.g..ssssssssssss..g.',
        '.wwwwwwwwwwwwwwwwww.',
        '..dwwwwwwwwwwwwwwd..',
        '...dddddddddddddd...'
      ]
    },
    research_sub: {
      pal: { y: '#f5c542', d: '#b88616', c: '#ffe88a', w: '#7cf5ff', m: '#4a5568', g: '#fff5b8' },
      grid: [
        '........mm..........',
        '.......yyyy.........',
        '......yywwyy........',
        '....yyyyyyyyyy..g...',
        '..myyywwyywwyyccgg..',
        '.mmyyyyyyyyyyyyyyy..',
        '..mdddddddddddddd...'
      ]
    },
    galleon: {
      pal: { w: '#5c3419', d: '#361d0c', k: '#1f2430', c: '#e8eef5', g: '#ffb347', r: '#d93838' },
      grid: [
        '.....kk....kk.......',
        '....kkkk..kkkk......',
        '....kcck..kcck..g...',
        '....kkkk..kkkk.ggg..',
        '.....kk....kk...g...',
        '..gggggggggggggggg..',
        '.gwwwwwwwwwwwwwwwwg.',
        '..dwwgwwgwwgwwgwwd..',
        '...dddddddddddddd...'
      ]
    },
    catamaran: {
      pal: { w: '#1c2b42', d: '#0d1726', c: '#5effea', b: '#2b9ed8', g: '#80ffe8', k: '#e6f2fa' },
      grid: [
        '........cc..........',
        '.......ccbc.........',
        '......ccbbbc........',
        '.....ccbbbbbc..g....',
        '....ccbbbbbbbcggg...',
        '...ccccccccccccg....',
        '..wwwwwwwwwwwwwwww..',
        '.cddddddddddddddddc.',
        '..cc............cc..'
      ]
    },
    ghost_ship: {
      pal: { w: '#1c4d4a', d: '#0d2928', c: '#5ee39a', g: '#a8ffcf', m: '#2b6e65' },
      grid: [
        '.....cc....cc.......',
        '....cggc..cggc......',
        '....cggc..cggc..g...',
        '....c.gc..c.gc.ggg..',
        '.....cc....cc...g...',
        '..cccccccccccccccc..',
        '.cwwwwwwwwwwwwwwwwc.',
        '..dwwgwwgwwgwwgwwd..',
        '...dddddddddddddd...'
      ]
    },
    aether_yacht: {
      pal: { w: '#401c78', d: '#1f0c42', c: '#ff70e0', g: '#ffe878', s: '#80ffe8', k: '#ffffff' },
      grid: [
        '........gg..........',
        '.......gccg.........',
        '......gcskcg........',
        '.....gcckkccg..g....',
        '....gcccsscccgggg...',
        '..gggggggggggggggg..',
        '.swwwwwwwwwwwwwwwws.',
        '..dwwcwwgwwcwwgwwd..',
        '...dddddddddddddd...'
      ]
    }
  };

  // Aquarium decorations pixel art
  const DECOR_ART = {
    kelp: {
      pal: { a: '#1e6e4b', b: '#34a86e', c: '#6be39f' },
      grid: [
        '....bc....',
        '...ba.....',
        '....bc.b..',
        '...ba.bc..',
        '..ab..ba..',
        '...bc.ab..',
        '..ab..bc..',
        '...ba.ba..',
        '..ab..ab..',
        '.aabbaab..'
      ]
    },
    coral: {
      pal: { a: '#b83b5e', b: '#f06c8e', c: '#ffadc2', g: '#ffe680' },
      grid: [
        '..g....g..',
        '.bc...cb..',
        '.ab.g.ba..',
        '..bcbcba..',
        '.abbbbbba.',
        '..abbbba..',
        '...aaaa...'
      ]
    },
    anemone: {
      pal: { a: '#8c2d6e', b: '#e35bb5', c: '#ffb3e6', g: '#fff08a' },
      grid: [
        '.g..g..g..',
        'cb.cb.bc.g',
        '.b.bb.b.bc',
        '..bbbbbb..',
        '.aabbbbaa.',
        '.aaaaaaaa.'
      ]
    },
    anchor: {
      pal: { a: '#4a5568', b: '#718096', c: '#a0aec0', m: '#38a169' },
      grid: [
        '....cc....',
        '...c..c...',
        '....bb....',
        '..bbbbbb..',
        '....bm....',
        '....bb....',
        '.b..bb..b.',
        '.bb.bb.bb.',
        '..bbbbbb..',
        '....aa....'
      ]
    },
    vent: {
      pal: { a: '#2d3142', b: '#4f5d75', c: '#ff7b54', g: '#ffd166' },
      grid: [
        '....gg....',
        '...gccg...',
        '..abbbba..',
        '..abbbba..',
        '.aabbbbaa.',
        'aaabbbbaaa'
      ]
    },
    chest: {
      pal: { a: '#5c3419', b: '#9c5a2c', c: '#ffd166', g: '#fff3b0', m: '#8d99ae' },
      grid: [
        '.bbbbbbbb.',
        'bmmmmmmmmb',
        'bccccccccb',
        'bgcgccgcgb',
        'abbbbbbbba',
        'abbbccbbba',
        'aaaaaaaaaa'
      ]
    },
    moai: {
      pal: { a: '#4a525a', b: '#737d87', c: '#9ba6b0', m: '#3b8c5a' },
      grid: [
        '..mmbbb...',
        '..mbbbb...',
        '.abbbccb..',
        '.abaaabb..',
        '.abbbccb..',
        '.abbbabb..',
        '.abbbbbb..',
        'aabbbbbbaa'
      ]
    },
    castle: {
      pal: { a: '#5c677d', b: '#97a6bd', c: '#ced8e8', g: '#ffe57f', r: '#d94e4e' },
      grid: [
        '.r......r.',
        'bbb....bbb',
        'bgb.bb.bgb',
        'bbbbbbbbbb',
        'bbgbbbbgbb',
        'bbbbaabbbb',
        'bbbbaabbbb',
        'aaaaaaaaaa'
      ]
    },
    geode: {
      pal: { a: '#3b2459', b: '#7c4dff', c: '#c4a1ff', g: '#ffffff' },
      grid: [
        '....g.....',
        '...cbc....',
        '..cbbbc.g.',
        '.abbbbccbc',
        'aabbbbbbba',
        'aaaaaaaaaa'
      ]
    },
    sub: {
      pal: { a: '#b88616', b: '#f5c542', c: '#ffe88a', w: '#7cf5ff', m: '#4a5568' },
      grid: [
        '.....mm.....',
        '.....bb.....',
        '...bbbbbb...',
        '.mbbwbbwbbb.',
        'mmbbbbbbccbb',
        '.mbbbbbbbbb.',
        '...aaaaaa...'
      ]
    },
    driftwood: {
      pal: { a: '#593d2b', b: '#8c6548', c: '#b8906e', m: '#38a169' },
      grid: [
        '...mbbbm....',
        '..bbcccbb...',
        '.abbb.bbba..',
        'abb.....bba.',
        'aa.......aa.'
      ]
    },
    shell_bed: {
      pal: { a: '#8c4b6e', b: '#d98cb3', c: '#ffd9ec', p: '#ffffff', g: '#fff5b8' },
      grid: [
        '..cccccc....',
        '.bbbbbbbb...',
        '.bbgpgbbb...',
        'abbbpbbbba..',
        '.aaaaaaaa...'
      ]
    },
    barrel: {
      pal: { a: '#523018', b: '#8c532b', c: '#b87644', m: '#718096', s: '#38a169' },
      grid: [
        '..mmmmmm..',
        '.bccccccb.',
        '.bbbbbbbb.',
        '.mmmmmmmm.',
        '.bsbbbbbb.',
        '..aaaaaa..'
      ]
    },
    lantern_post: {
      pal: { a: '#2d3748', b: '#4a5568', c: '#ffd166', g: '#fff5b8' },
      grid: [
        '...bbbb...',
        '..bcggcb..',
        '..bccccb..',
        '...bbbb...',
        '....bb....',
        '....bb....',
        '...aaaa...'
      ]
    },
    pillar: {
      pal: { a: '#5c6b7a', b: '#9fb0c2', c: '#dce6f2', g: '#5effea' },
      grid: [
        '.cccccccc.',
        '..bbbbbb..',
        '..bbgbbb..',
        '..bbbbgb..',
        '..bbgbbb..',
        '..bbbbbb..',
        '.aaaaaaaa.'
      ]
    },
    shipwreck: {
      pal: { a: '#4a2b18', b: '#7a4829', c: '#b87644', s: '#e2e8f0', g: '#ffe57f' },
      grid: [
        '.....s......',
        '....sss.....',
        '.....b......',
        '..bbbbbcc...',
        '.abbgbbgba..',
        '.aabbbbbba..',
        '..aaaaaaa...'
      ]
    },
    statue: {
      pal: { a: '#4a5568', b: '#718096', c: '#ffd166', g: '#fff3a8' },
      grid: [
        '..c.cc.c..',
        '..ccggcc..',
        '....cc....',
        '....cc....',
        '..bbbbbb..',
        '.aabbbbaa.',
        '.aaaaaaaa.'
      ]
    },
    biolume_tree: {
      pal: { a: '#1c4d59', b: '#2ec4b6', c: '#80ffe8', g: '#ff70e0' },
      grid: [
        '..g.cc.g..',
        '.cbccccbc.',
        'ccbcggcbcc',
        '..bccccb..',
        '....aa....',
        '....aa....',
        '...aaaa...'
      ]
    },
    portal: {
      pal: { a: '#2b1a59', b: '#6e3bc9', c: '#ff70e0', g: '#80ffe8' },
      grid: [
        '..bbbbbb..',
        '.bbccccbb.',
        'bbcg..gcbb',
        'bbc.gg.cbb',
        'bbcg..gcbb',
        'aaa....aaa'
      ]
    },
    crown_relic: {
      pal: { a: '#8c5a12', b: '#ffb347', c: '#fff08a', r: '#ff4d6d', g: '#5effea' },
      grid: [
        '.c..cc..c.',
        '.cbccccbc.',
        '.brbgbgbr.',
        '.bbbbbbbb.',
        '.aaaaaaaa.'
      ]
    }
  };

  function getFishCanvas(speciesId, frame = 0, scale = 2, shiny = false) {
    const key = `fish:${speciesId}:${frame}:${scale}:${shiny ? 1 : 0}`;
    if (cache.has(key)) return cache.get(key);
    const art = FISH_ART[speciesId];
    if (!art) return null;
    const grid = frame === 0 ? art.f0 : art.f1;
    const canvas = renderGrid(grid, art.pal, scale, shiny);
    cache.set(key, canvas);
    return canvas;
  }

  function getBoatCanvas(boatId = 'trawler', scale = 3) {
    // Support legacy call getBoatCanvas(3)
    if (typeof boatId === 'number') { scale = boatId; boatId = 'trawler'; }
    const art = BOATS_ART[boatId] || BOATS_ART.trawler;
    const key = `boat:${boatId}:${scale}`;
    if (cache.has(key)) return cache.get(key);
    const canvas = renderGrid(art.grid, art.pal, scale, false);
    cache.set(key, canvas);
    return canvas;
  }

  function getBoatDataUrl(boatId = 'trawler') {
    const key = `url:boat:${boatId}`;
    if (cache.has(key)) return cache.get(key);
    const c = getBoatCanvas(boatId, 3);
    if (!c) return '';
    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }

  function getDecorCanvas(decorId, scale = 3) {
    const key = `decor:${decorId}:${scale}`;
    if (cache.has(key)) return cache.get(key);
    const art = DECOR_ART[decorId];
    if (!art) return null;
    const canvas = renderGrid(art.grid, art.pal, scale, false);
    cache.set(key, canvas);
    return canvas;
  }

  // Generate a small dataURL thumbnail for UI cards
  function getFishDataUrl(speciesId, shiny = false) {
    const key = `url:fish:${speciesId}:${shiny ? 1 : 0}`;
    if (cache.has(key)) return cache.get(key);
    const c = getFishCanvas(speciesId, 0, 3, shiny);
    if (!c) return '';
    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }

  function getDecorDataUrl(decorId) {
    const key = `url:decor:${decorId}`;
    if (cache.has(key)) return cache.get(key);
    const c = getDecorCanvas(decorId, 3);
    if (!c) return '';
    const url = c.toDataURL();
    cache.set(key, url);
    return url;
  }

  return {
    getFishCanvas,
    getBoatCanvas,
    getBoatDataUrl,
    getDecorCanvas,
    getFishDataUrl,
    getDecorDataUrl
  };
})();
