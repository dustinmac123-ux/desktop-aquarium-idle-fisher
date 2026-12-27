// ============================================================================
// Abyssal Trawler — Near-Photorealistic Held-Fish Macro Painter &
// Old Fisherman Dock Scale Polaroid Renderer
// ============================================================================

window.FISH_PHOTO = (() => {
  const { RARITIES, getSpeciesById, getMutationById } = window.FISH_DATA;

  // Color utilities for realistic 3D shading
  function hexToRgb(hex) {
    const c = (hex || '#63d2ff').replace('#', '');
    return {
      r: parseInt(c.slice(0, 2), 16) || 99,
      g: parseInt(c.slice(2, 4), 16) || 210,
      b: parseInt(c.slice(4, 6), 16) || 255
    };
  }

  function shade(hex, factor) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
  }

  function rgba(hex, a) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  // Species anatomical archetype & realistic palette map (all 48 species!)
  const SPECIES_STYLE = {
    // Trash (8)
    rusty_boot:      { kind: 'boot',    c1: '#6e472b', c2: '#3d2415', acc: '#4d8c66' },
    tin_can:         { kind: 'can',     c1: '#9aa5b1', c2: '#52606d', acc: '#b85c38' },
    broken_compass:  { kind: 'dial',    c1: '#c79a4b', c2: '#6e4e1c', acc: '#e04f4f' },
    glass_bottle:    { kind: 'bottle',  c1: '#4db8a5', c2: '#1f5e54', acc: '#f0dfb8' },
    sunken_porthole: { kind: 'dial',    c1: '#a8803c', c2: '#4d3716', acc: '#5c94bd' },
    tangled_buoy:    { kind: 'buoy',    c1: '#c94444', c2: '#6b1d1d', acc: '#e8eef5' },
    abyssal_gear:    { kind: 'gear',    c1: '#b89454', c2: '#59421d', acc: '#e0c68b' },
    pressure_gauge:  { kind: 'dial',    c1: '#7c8b9c', c2: '#384352', acc: '#ff5252' },

    // Shallows (10)
    lantern_anchovy: { kind: 'fish',    c1: '#7ab8d9', c2: '#2d5c82', acc: '#7cf5ff', lure: 'nose' },
    bubble_puffer:   { kind: 'puffer',  c1: '#f0c869', c2: '#a87624', acc: '#fff3c4' },
    glass_shrimp:    { kind: 'shrimp',  c1: '#a6f2e8', c2: '#4ba39c', acc: '#ff9ec7' },
    moon_crab:       { kind: 'crab',    c1: '#e06c53', c2: '#8a2f22', acc: '#ffe0b5' },
    sunspot_jelly:   { kind: 'jelly',   c1: '#ffcf6b', c2: '#e07a32', acc: '#fff4bd' },
    ribbon_eel:      { kind: 'eel',     c1: '#2ea8e0', c2: '#134a78', acc: '#ffe866' },
    leafy_seahorse:  { kind: 'seahorse',c1: '#42bf7f', c2: '#1a6140', acc: '#a8ffcf' },
    peacock_mantis:  { kind: 'shrimp',  c1: '#35d694', c2: '#1d5b8c', acc: '#ff66c4' },
    golden_koi:      { kind: 'fish',    c1: '#ffae3d', c2: '#b84b14', acc: '#fff2b2', fins: 'flowing' },
    celestial_manta: { kind: 'manta',   c1: '#c95ce6', c2: '#461a73', acc: '#ffe878' },

    // Twilight (10)
    hatchetfish:     { kind: 'hatchet', c1: '#b0cce0', c2: '#4b6b85', acc: '#7cf5ff' },
    sea_angel:       { kind: 'angel',   c1: '#ff94d2', c2: '#9e3e7a', acc: '#ff4d6d' },
    lantern_squid:   { kind: 'squid',   c1: '#528fe0', c2: '#1d3a73', acc: '#70f8ff' },
    barreleye:       { kind: 'fish',    c1: '#46627a', c2: '#1f3040', acc: '#7cff6b', dome: true },
    dumbo_octopus:   { kind: 'octopus', c1: '#ff9ec2', c2: '#b84f7b', acc: '#ffe0ec', ears: true },
    vampire_squid:   { kind: 'octopus', c1: '#9c1f44', c2: '#450c1e', acc: '#7cf5ff', cape: true },
    sunfish_mola:    { kind: 'mola',    c1: '#9eb8cc', c2: '#4d667d', acc: '#e3f2ff' },
    oarfish_fry:     { kind: 'eel',     c1: '#cfe3f2', c2: '#6b859c', acc: '#ff4563', crest: true },
    crystal_nautilus:{ kind: 'nautilus',c1: '#ffb347', c2: '#7a4212', acc: '#7cf5ff' },
    astral_whale:    { kind: 'whale',   c1: '#7d44c9', c2: '#27104d', acc: '#ff96eb' },

    // Midnight (10)
    blobfish:        { kind: 'blob',    c1: '#f0a3b5', c2: '#a35d70', acc: '#ffdbe3' },
    giant_isopod:    { kind: 'isopod',  c1: '#9aa8c4', c2: '#4b566e', acc: '#d4e0f5' },
    black_dragonfish:{ kind: 'eel',     c1: '#30293d', c2: '#120e1a', acc: '#ff4d6d' },
    fangtooth:       { kind: 'fish',    c1: '#4d3d6b', c2: '#1e162e', acc: '#ffe078', fangs: true },
    anglerfish:      { kind: 'fish',    c1: '#693c5e', c2: '#2b1526', acc: '#fff066', lure: 'angler', fangs: true },
    pelican_eel:     { kind: 'eel',     c1: '#322a52', c2: '#130f24', acc: '#ff70c8' },
    frilled_shark:   { kind: 'eel',     c1: '#4f6482', c2: '#202b3d', acc: '#d95b7a' },
    ghost_shark:     { kind: 'fish',    c1: '#87b6d6', c2: '#395870', acc: '#a8f9ff', fins: 'flowing' },
    abyssal_kraken:  { kind: 'octopus', c1: '#e06430', c2: '#732210', acc: '#ffe878' },
    eclipse_serpent: { kind: 'eel',     c1: '#6c2cb8', c2: '#1c0a36', acc: '#ffd166', crest: true },

    // Hadal (10)
    comb_jelly:      { kind: 'jelly',   c1: '#5effea', c2: '#1c6d8c', acc: '#ff70c8', rainbow: true },
    snailfish:       { kind: 'blob',    c1: '#ffb3cc', c2: '#a85b78', acc: '#ffe8f0' },
    sea_pig:         { kind: 'blob',    c1: '#ffadc2', c2: '#9e546b', acc: '#ffe3eb' },
    void_axolotl:    { kind: 'axolotl', c1: '#794cc4', c2: '#331b5c', acc: '#ff85f7' },
    biolume_nautilus:{ kind: 'nautilus',c1: '#c48f45', c2: '#543817', acc: '#fff08a' },
    sea_dragon:      { kind: 'seahorse',c1: '#35c4b0', c2: '#13574f', acc: '#ffe870' },
    coelacanth:      { kind: 'fish',    c1: '#3d69b8', c2: '#172a54', acc: '#a8d5ff', spots: true },
    phantom_jelly:   { kind: 'jelly',   c1: '#a855f7', c2: '#3b1569', acc: '#ff70e0' },
    glass_leviathan: { kind: 'jelly',   c1: '#80ffe8', c2: '#1f6e80', acc: '#c480ff' },
    cosmic_leviathan:{ kind: 'fish',    c1: '#e868d8', c2: '#33126e', acc: '#80ffe8', fins: 'flowing', spots: true },

    // Bottom Dwellers (12)
    hermit_crab:      { kind: 'crab',   c1: '#d98c54', c2: '#7a4520', acc: '#ff6b54' },
    red_starfish:     { kind: 'jelly',  c1: '#e84848', c2: '#8c1c1c', acc: '#ffd166' },
    sea_urchin:       { kind: 'puffer', c1: '#7c32b8', c2: '#2e0d4d', acc: '#ffe57f' },
    sand_dollar:      { kind: 'nautilus',c1: '#d9c6a3',c2: '#7a684c', acc: '#ffe57f' },
    blue_lobster:     { kind: 'shrimp', c1: '#2b78e4', c2: '#102b5e', acc: '#7cc8ff' },
    brittle_star:     { kind: 'jelly',  c1: '#32d9c8', c2: '#125952', acc: '#ff70e0' },
    spider_crab:      { kind: 'crab',   c1: '#e06444', c2: '#7a2614', acc: '#ffa68a' },
    king_lobster:     { kind: 'shrimp', c1: '#d9388a', c2: '#5c1038', acc: '#ffd166' },
    horseshoe_crab:   { kind: 'isopod', c1: '#6c8596', c2: '#2e3c47', acc: '#7cf5ff' },
    yeti_crab:        { kind: 'crab',   c1: '#d8eeff', c2: '#7c94a8', acc: '#7cf5ff' },
    abyssal_king_crab:{ kind: 'crab',   c1: '#423654', c2: '#181224', acc: '#ffb347' },
    astral_starfish:  { kind: 'jelly',  c1: '#c252e8', c2: '#3b1066', acc: '#ffe878', rainbow: true }
  };

  function drawGlossyEye(ctx, x, y, r, irisColor = '#ffe57f') {
    // Socket shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.18, 0, Math.PI * 2);
    ctx.fill();
    // Metallic iris gradient
    const ig = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
    ig.addColorStop(0, '#ffffff');
    ig.addColorStop(0.35, irisColor);
    ig.addColorStop(1, shade(irisColor, 0.35));
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // Deep glass pupil
    ctx.fillStyle = '#070b14';
    ctx.beginPath();
    ctx.arc(x + r * 0.08, y, r * 0.54, 0, Math.PI * 2);
    ctx.fill();
    // Dual wet cornea reflections
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(x + r * 0.3, y + r * 0.28, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Core realistic creature painter centered at (cx, cy) fitting within (mw x mh)
  function drawRealisticCreature(ctx, fish, cx, cy, mw, mh) {
    const sp = getSpeciesById(fish.speciesId);
    if (!sp) return;
    const baseSt = SPECIES_STYLE[sp.id] || { kind: 'fish', c1: sp.glow || '#63d2ff', c2: '#1b3d5c', acc: '#ffffff' };
    const mut = getMutationById(fish.mutation);

    // Shift palette toward radiant gold for Shiny, or tint for Mutation
    const c1 = fish.shiny ? '#ffd970' : (mut && mut.id === 'gilded' ? '#ffd166' : baseSt.c1);
    const c2 = fish.shiny ? '#9c6b1c' : (mut && mut.id === 'gilded' ? '#8c5a12' : baseSt.c2);
    const acc = mut ? mut.color : (fish.shiny ? '#fff7c2' : baseSt.acc);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.imageSmoothingEnabled = true;

    // Soft drop shadow for 3D depth
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;

    const k = baseSt.kind;
    const s = Math.min(mw / 160, mh / 100);
    ctx.scale(s, s);

    if (k === 'fish' || k === 'puffer' || k === 'hatchet' || k === 'mola' || k === 'blob') {
      const rx = k === 'puffer' ? 42 : k === 'mola' ? 38 : k === 'hatchet' ? 36 : 56;
      const ry = k === 'puffer' ? 38 : k === 'mola' ? 44 : k === 'hatchet' ? 32 : k === 'blob' ? 34 : 27;

      // Translucent caudal (tail) fin
      const tailLen = baseSt.fins === 'flowing' ? 46 : k === 'mola' ? 14 : 32;
      const tailGrad = ctx.createLinearGradient(-rx, 0, -rx - tailLen, 0);
      tailGrad.addColorStop(0, rgba(c1, 0.92));
      tailGrad.addColorStop(1, rgba(acc, 0.35));
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(-rx + 8, 0);
      ctx.quadraticCurveTo(-rx - tailLen * 0.6, -ry * 1.05, -rx - tailLen, -ry * 0.85);
      ctx.quadraticCurveTo(-rx - tailLen * 0.55, 0, -rx - tailLen, ry * 0.85);
      ctx.quadraticCurveTo(-rx - tailLen * 0.6, ry * 1.05, -rx + 8, 0);
      ctx.fill();

      // Dorsal & ventral translucent fins
      ctx.fillStyle = rgba(acc, 0.45);
      ctx.beginPath();
      ctx.moveTo(-rx * 0.35, -ry * 0.85);
      ctx.quadraticCurveTo(0, -ry * (baseSt.fins === 'flowing' ? 1.85 : 1.5), rx * 0.35, -ry * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-rx * 0.25, ry * 0.82);
      ctx.quadraticCurveTo(0, ry * 1.45, rx * 0.25, ry * 0.78);
      ctx.closePath();
      ctx.fill();

      // Main 3D sculpted body
      const bodyGrad = ctx.createRadialGradient(rx * 0.15, -ry * 0.35, 6, 0, 0, rx * 1.15);
      bodyGrad.addColorStop(0, shade(c1, 1.32));
      bodyGrad.addColorStop(0.55, c1);
      bodyGrad.addColorStop(1, c2);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior for realistic overlapping scales, spots & wet sheen
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();

      if (k !== 'blob') {
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        for (let row = -3; row <= 3; row++) {
          for (let col = -5; col <= 4; col++) {
            const sx = col * 11 + (row % 2 ? 5.5 : 0);
            const sy = row * 8.5;
            ctx.beginPath();
            ctx.arc(sx, sy, 6, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
          }
        }
      }

      // Bioluminescent starry speckles
      if (baseSt.spots || fish.shiny) {
        ctx.fillStyle = rgba(acc, 0.8);
        for (let i = 0; i < 16; i++) {
          const sx = -rx * 0.7 + ((i * 29) % (rx * 1.3));
          const sy = -ry * 0.6 + ((i * 19) % (ry * 1.2));
          ctx.beginPath();
          ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Wet top specular highlight ridge
      const sheen = ctx.createLinearGradient(0, -ry, 0, -ry * 0.1);
      sheen.addColorStop(0, 'rgba(255,255,255,0.52)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.beginPath();
      ctx.ellipse(4, -ry * 0.52, rx * 0.72, ry * 0.32, -0.05, 0, Math.PI * 2);
      ctx.fill();

      // Subtle gill curve
      ctx.strokeStyle = rgba(c2, 0.7);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rx * 0.25, 2, ry * 0.55, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
      ctx.restore();

      // Pectoral side fin (translucent)
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = rgba(acc, 0.48);
      ctx.beginPath();
      ctx.ellipse(rx * 0.05, ry * 0.28, 16, 8, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Special anatomical features
      if (baseSt.dome) {
        // Barreleye transparent glass forehead!
        ctx.save();
        ctx.shadowBlur = 0;
        const dg = ctx.createRadialGradient(rx * 0.38, -ry * 0.52, 2, rx * 0.38, -ry * 0.42, 22);
        dg.addColorStop(0, 'rgba(210, 255, 255, 0.75)');
        dg.addColorStop(1, 'rgba(110, 220, 235, 0.22)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(rx * 0.35, -ry * 0.45, 20, Math.PI, 0);
        ctx.fill();
        drawGlossyEye(ctx, rx * 0.32, -ry * 0.55, 6.5, '#7cff6b');
        drawGlossyEye(ctx, rx * 0.48, -ry * 0.48, 5.5, '#7cff6b');
        ctx.restore();
      } else {
        drawGlossyEye(ctx, rx * 0.52, -ry * 0.22, k === 'blob' ? 6 : 8, acc);
      }

      if (baseSt.lure === 'angler') {
        ctx.save();
        ctx.strokeStyle = shade(c1, 0.8);
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx * 0.35, -ry * 0.8);
        ctx.quadraticCurveTo(rx * 0.95, -ry * 1.75, rx * 1.12, -ry * 0.5);
        ctx.stroke();
        const lg = ctx.createRadialGradient(rx * 1.12, -ry * 0.45, 2, rx * 1.12, -ry * 0.45, 18);
        lg.addColorStop(0, '#ffffff');
        lg.addColorStop(0.4, acc);
        lg.addColorStop(1, 'rgba(255,240,102,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(rx * 1.12, -ry * 0.45, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (baseSt.fangs) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f5f7fa';
        for (let t = 0; t < 4; t++) {
          const tx = rx * 0.55 + t * 6;
          ctx.beginPath();
          ctx.moveTo(tx, ry * 0.32);
          ctx.lineTo(tx + 2.5, ry * 0.04);
          ctx.lineTo(tx + 5, ry * 0.32);
          ctx.fill();
        }
        ctx.restore();
      }

      if (k === 'puffer') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff3c4';
        for (let a = 0; a < 14; a++) {
          const ang = (a / 14) * Math.PI * 2;
          const sx = Math.cos(ang) * (rx + 4);
          const sy = Math.sin(ang) * (ry + 4);
          ctx.beginPath();
          ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    else if (k === 'jelly') {
      // Translucent bioluminescent medusa bell + flowing silk tentacles
      for (let t = -3; t <= 3; t++) {
        ctx.strokeStyle = rgba(baseSt.rainbow ? ['#ff70c8', '#ffe66d', '#5effea', '#70a8ff'][Math.abs(t) % 4] : acc, 0.65);
        ctx.lineWidth = t === 0 ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(t * 9, 4);
        ctx.bezierCurveTo(t * 12 + 8, 22, t * 8 - 8, 34, t * 11, 46);
        ctx.stroke();
      }
      const bellGrad = ctx.createRadialGradient(-8, -22, 4, 0, -10, 42);
      bellGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
      bellGrad.addColorStop(0.45, rgba(c1, 0.85));
      bellGrad.addColorStop(1, rgba(c2, 0.72));
      ctx.fillStyle = bellGrad;
      ctx.beginPath();
      ctx.arc(0, 6, 38, Math.PI, 0, false);
      ctx.quadraticCurveTo(0, 16, -38, 6);
      ctx.fill();
      // Glass dome highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(-12, -16, 14, 7, -0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    else if (k === 'octopus' || k === 'squid') {
      // Curling sucker-lined tentacles
      for (let t = -2; t <= 2; t++) {
        ctx.strokeStyle = c2;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(t * 10, 12);
        ctx.quadraticCurveTo(t * 18 + 6, 30, t * 22, 42);
        ctx.stroke();
        ctx.strokeStyle = c1;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      // Sculpted wet mantle
      const mg = ctx.createRadialGradient(-8, -16, 4, 0, -6, 40);
      mg.addColorStop(0, shade(c1, 1.3));
      mg.addColorStop(0.6, c1);
      mg.addColorStop(1, c2);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(0, -8, k === 'squid' ? 24 : 34, k === 'squid' ? 38 : 30, 0, 0, Math.PI * 2);
      ctx.fill();
      if (baseSt.ears) {
        ctx.fillStyle = rgba(c1, 0.9);
        ctx.beginPath();
        ctx.ellipse(-34, -18, 12, 7, -0.4, 0, Math.PI * 2);
        ctx.ellipse(34, -18, 12, 7, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossyEye(ctx, -12, -2, 7.5, acc);
      drawGlossyEye(ctx, 12, -2, 7.5, acc);
    }

    else if (k === 'eel') {
      // Sinuous glowing S-body
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgba(acc, 0.55);
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(-64, 14);
      ctx.bezierCurveTo(-30, -34, 10, 34, 52, -4);
      ctx.stroke();

      const eg = ctx.createLinearGradient(-64, -20, 56, 20);
      eg.addColorStop(0, c2);
      eg.addColorStop(0.5, c1);
      eg.addColorStop(1, shade(c1, 1.25));
      ctx.strokeStyle = eg;
      ctx.lineWidth = 15;
      ctx.stroke();

      // Head & eye
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.ellipse(54, -4, 16, 11, -0.1, 0, Math.PI * 2);
      ctx.fill();
      drawGlossyEye(ctx, 58, -7, 5.5, acc);
      if (baseSt.crest) {
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(48, -14); ctx.lineTo(38, -34);
        ctx.moveTo(54, -14); ctx.lineTo(50, -36);
        ctx.stroke();
      }
    }

    else if (k === 'manta' || k === 'whale') {
      const wg = ctx.createRadialGradient(0, -14, 6, 0, 0, 72);
      wg.addColorStop(0, shade(c1, 1.3));
      wg.addColorStop(0.6, c1);
      wg.addColorStop(1, c2);
      ctx.fillStyle = wg;
      if (k === 'manta') {
        ctx.beginPath();
        ctx.moveTo(62, 0);
        ctx.quadraticCurveTo(10, -48, -18, -42);
        ctx.quadraticCurveTo(-8, -10, -56, 0);
        ctx.quadraticCurveTo(-8, 10, -18, 42);
        ctx.quadraticCurveTo(10, 48, 62, 0);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(4, 0, 56, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-46, 0);
        ctx.lineTo(-70, -24);
        ctx.lineTo(-64, 0);
        ctx.lineTo(-70, 24);
        ctx.closePath();
        ctx.fill();
      }
      // Constellation flecks
      ctx.fillStyle = rgba(acc, 0.9);
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(-28 + i * 7, Math.sin(i * 1.9) * 14, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossyEye(ctx, 36, -6, 6.5, acc);
    }

    else if (k === 'shrimp' || k === 'crab' || k === 'isopod') {
      const cg = ctx.createRadialGradient(0, -14, 4, 0, 0, 54);
      cg.addColorStop(0, shade(c1, 1.32));
      cg.addColorStop(0.6, c1);
      cg.addColorStop(1, c2);
      ctx.fillStyle = cg;
      if (k === 'crab') {
        // Claws & legs
        ctx.strokeStyle = c2; ctx.lineWidth = 4;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.moveTo(-26, i * 10); ctx.lineTo(-48, i * 14 + 8); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(26, i * 10); ctx.lineTo(48, i * 14 + 8); ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(0, 4, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
        drawGlossyEye(ctx, -12, -16, 5.5, acc);
        drawGlossyEye(ctx, 12, -16, 5.5, acc);
      } else {
        // Segmented glossy carapace
        for (let seg = -3; seg <= 2; seg++) {
          ctx.beginPath();
          ctx.ellipse(seg * 13, Math.abs(seg) * 1.5, 16, 18 - Math.abs(seg) * 1.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Long whiskers
        ctx.strokeStyle = rgba(acc, 0.8); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(36, -6); ctx.quadraticCurveTo(64, -28, 72, -14); ctx.stroke();
        drawGlossyEye(ctx, 32, -6, 6, acc);
      }
    }

    else if (k === 'nautilus') {
      // Logarithmic pearlescent spiral shell
      const ng = ctx.createRadialGradient(-6, -12, 4, 0, 0, 40);
      ng.addColorStop(0, '#fff5db');
      ng.addColorStop(0.45, c1);
      ng.addColorStop(1, c2);
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(-6, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(acc, 0.85);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4; a += 0.2) {
        const r = 2 + a * 2.3;
        const sx = -6 + Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      drawGlossyEye(ctx, 26, -4, 6.5, acc);
    }

    else if (k === 'seahorse' || k === 'axolotl' || k === 'angel') {
      const eg = ctx.createRadialGradient(0, -14, 4, 0, 0, 46);
      eg.addColorStop(0, shade(c1, 1.3));
      eg.addColorStop(0.6, c1);
      eg.addColorStop(1, c2);
      ctx.fillStyle = eg;
      if (k === 'axolotl') {
        // Feathery glowing gills
        ctx.strokeStyle = acc; ctx.lineWidth = 4; ctx.lineCap = 'round';
        for (let g = -1; g <= 1; g++) {
          ctx.beginPath(); ctx.moveTo(14, -10 + g * 8); ctx.lineTo(0, -26 + g * 8); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(14, 10 + g * 8); ctx.lineTo(0, 26 + g * 8); ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(-10, 0, 44, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(26, 0, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
        drawGlossyEye(ctx, 34, -6, 5.5, '#120824');
      } else {
        // Graceful vertical body & translucent wings/fronds
        ctx.fillStyle = rgba(acc, 0.55);
        ctx.beginPath();
        ctx.ellipse(-28, -4, 24, 12, -0.3, 0, Math.PI * 2);
        ctx.ellipse(28, -4, 24, 12, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        drawGlossyEye(ctx, 6, -16, 5.5, acc);
      }
    }

    else {
      // Hyper-detailed wet Ocean Trash close-up (boot, can, dial, bottle, buoy, gear!)
      const tg = ctx.createLinearGradient(-34, -34, 34, 34);
      tg.addColorStop(0, shade(c1, 1.28));
      tg.addColorStop(0.55, c1);
      tg.addColorStop(1, c2);
      ctx.fillStyle = tg;
      if (k === 'boot') {
        ctx.beginPath();
        ctx.roundRect(-24, -36, 30, 56, 8);
        ctx.roundRect(-24, 4, 58, 28, 12);
        ctx.fill();
        ctx.fillStyle = acc; // mossy barnacle patch
        ctx.beginPath(); ctx.arc(-8, -14, 9, 0, Math.PI * 2); ctx.fill();
      } else if (k === 'dial' || k === 'gear') {
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8f0f5';
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = acc; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -14); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.roundRect(-28, -32, 56, 64, 12); ctx.fill();
        ctx.fillStyle = rgba(acc, 0.7);
        ctx.fillRect(-20, -8, 40, 16);
      }
      // Wet specular glaze
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(-10, -18, 14, 6, -0.4, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // Render a near-photorealistic macro photograph of the held fish!
  function renderHdFish(canvas, fish) {
    if (!canvas || !fish) return;
    const sp = getSpeciesById(fish.speciesId);
    if (!sp) return;
    const rar = RARITIES[sp.rarity] || RARITIES.common;
    const mut = getMutationById(fish.mutation);

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = true;

    // 1. Deep-ocean photographic studio backdrop with volumetric lighting
    const bg = ctx.createRadialGradient(w * 0.45, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.72);
    bg.addColorStop(0, '#1e5780');
    bg.addColorStop(0.55, '#0d2b47');
    bg.addColorStop(1, '#050e1c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft underwater sunbeams
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const rg = ctx.createLinearGradient(0, 0, 0, h);
      rg.addColorStop(0, 'rgba(160, 235, 255, 0.14)');
      rg.addColorStop(1, 'rgba(160, 235, 255, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(24 + i * 74, 0);
      ctx.lineTo(62 + i * 74, 0);
      ctx.lineTo(18 + i * 74, h);
      ctx.lineTo(-16 + i * 74, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Out-of-focus bokeh bubbles (camera depth-of-field!)
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const bx = ((i * 67 + 19) % w);
      const by = ((i * 43 + 17) % h);
      const br = 4 + (i % 4) * 4;
      ctx.fillStyle = `rgba(180, 240, 255, ${0.06 + (i % 3) * 0.03})`;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Soft rim aura for Shiny / Mutation / High-Tier
    const glowColor = mut ? mut.color : (fish.shiny ? '#ffe57f' : rar.color);
    const aura = ctx.createRadialGradient(w * 0.5, h * 0.5, 12, w * 0.5, h * 0.5, Math.min(w, h) * 0.52);
    aura.addColorStop(0, rgba(glowColor, 0.34));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // 2. Paint the near-photorealistic creature!
    drawRealisticCreature(ctx, fish, w * 0.5, h * 0.52, w * 0.84, h * 0.78);

    // 3. Subtle photographic lens vignette & specular sparkles
    const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.32, w / 2, h / 2, w * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 6, 14, 0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (fish.shiny || mut) {
      ctx.fillStyle = fish.shiny ? '#fff7c2' : mut.color;
      const pts = [[38, 32], [w - 42, 28], [46, h - 30], [w - 36, h - 34], [w * 0.52, 22]];
      for (const [px, py] of pts) {
        ctx.fillRect(Math.round(px) - 5, Math.round(py), 11, 1.5);
        ctx.fillRect(Math.round(px), Math.round(py) - 5, 1.5, 11);
      }
    }
  }

  // Draw a charming weathered old fisherman on the harbor dock
  function drawOldFisherman(ctx, baseX, floorY, p) {
    const px = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(baseX + x * p), Math.round(floorY - y * p), Math.round(w * p), Math.round(h * p));
    };
    px(-6, 4, 5, 4, '#242b33'); px(1, 4, 5, 4, '#242b33');
    px(-6, 1, 6, 1, '#15191f'); px(1, 1, 6, 1, '#15191f');
    px(-5, 11, 4, 7, '#2d4a66'); px(1, 11, 4, 7, '#2d4a66');
    px(-5, 12, 10, 2, '#22384d');
    px(-7, 22, 14, 11, '#e8a838'); px(-6, 22, 12, 10, '#f5be49');
    px(-1, 21, 2, 9, '#c7831e'); px(-5, 16, 3, 2, '#d49022'); px(2, 16, 3, 2, '#d49022');
    px(-10, 20, 3, 7, '#e8a838'); px(-9, 14, 3, 2, '#f0be99');
    px(7, 20, 6, 3, '#e8a838'); px(13, 20, 3, 2, '#f0be99');
    px(-4, 29, 8, 7, '#f0be99'); px(-3, 27, 2, 1, '#d97b7b'); px(2, 27, 2, 1, '#d97b7b');
    px(-2, 28, 1, 1, '#1c2430'); px(2, 28, 1, 1, '#1c2430');
    px(-5, 25, 10, 3, '#e6eef5'); px(-4, 23, 8, 2, '#ffffff'); px(-3, 21, 6, 2, '#d3dfe8');
    px(-1, 25, 3, 1, '#8c4444');
    px(-7, 30, 14, 2, '#d49022'); px(-5, 34, 10, 4, '#f5be49'); px(-5, 31, 10, 1, '#b87114');
  }

  // Render the full Trophy Dock Polaroid Photo (480x390) with realistic hanging fish!
  function renderTrophyPhoto(canvas, fish, captainName, formatWeight) {
    if (!canvas || !fish) return;
    const sp = getSpeciesById(fish.speciesId);
    if (!sp) return;
    const rar = RARITIES[sp.rarity] || RARITIES.common;
    const mut = getMutationById(fish.mutation);

    const W = 480;
    const H = 390;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;

    // Classic Polaroid White Paper Frame
    ctx.fillStyle = '#f5f2e9';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d6cfc0';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    const px0 = 18, py0 = 18, pw = W - 36, ph = 296;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px0, py0, pw, ph);
    ctx.clip();

    // Warm Harbor Sunset Sky
    const sky = ctx.createLinearGradient(0, py0, 0, py0 + ph * 0.68);
    sky.addColorStop(0, '#1a2a4c');
    sky.addColorStop(0.55, '#59416e');
    sky.addColorStop(0.85, '#c96f5b');
    sky.addColorStop(1, '#f2b872');
    ctx.fillStyle = sky;
    ctx.fillRect(px0, py0, pw, ph);

    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.arc(px0 + pw * 0.78, py0 + ph * 0.56, 26, 0, Math.PI * 2);
    ctx.fill();

    const seaY = py0 + Math.round(ph * 0.62);
    const sea = ctx.createLinearGradient(0, seaY, 0, py0 + ph);
    sea.addColorStop(0, '#1b4769');
    sea.addColorStop(1, '#0b1e33');
    ctx.fillStyle = sea;
    ctx.fillRect(px0, seaY, pw, ph - (seaY - py0));

    ctx.fillStyle = 'rgba(255, 224, 140, 0.45)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(px0 + pw * 0.72 - i * 4, seaY + 6 + i * 7, 44 - i * 4, 3);
    }

    // Wooden Harbor Pier Floor
    const dockY = py0 + ph - 52;
    ctx.fillStyle = '#6e472b';
    ctx.fillRect(px0, dockY, pw, 52);
    ctx.fillStyle = '#52321b';
    for (let x = px0; x < px0 + pw; x += 28) ctx.fillRect(x, dockY, 2, 52);
    ctx.fillStyle = '#8c5d3c';
    ctx.fillRect(px0, dockY, pw, 5);

    // Wooden Scale Gantry Frame
    const gantryLeft = px0 + 210;
    const gantryRight = px0 + 408;
    const beamY = py0 + 30;
    const scaleX = Math.round((gantryLeft + gantryRight) / 2);

    ctx.fillStyle = '#5c381f';
    ctx.fillRect(gantryLeft, beamY, 14, dockY - beamY + 4);
    ctx.fillRect(gantryRight - 14, beamY, 14, dockY - beamY + 4);
    ctx.fillStyle = '#7d4f2e';
    ctx.fillRect(gantryLeft + 2, beamY, 4, dockY - beamY + 4);
    ctx.fillRect(gantryRight - 12, beamY, 4, dockY - beamY + 4);
    ctx.fillStyle = '#5c381f';
    ctx.fillRect(gantryLeft - 10, beamY, gantryRight - gantryLeft + 20, 14);
    ctx.fillStyle = '#875735';
    ctx.fillRect(gantryLeft - 10, beamY + 2, gantryRight - gantryLeft + 20, 4);

    // Accurate Brass Hanging Dock Scale
    const weightKg = typeof fish.weightKg === 'number' ? fish.weightKg : 0.2;
    const scaleMax = weightKg <= 1 ? 1 : weightKg <= 10 ? 10 : weightKg <= 50 ? 50 : weightKg <= 150 ? 150 : 500;
    const dialRatio = Math.min(1, weightKg / scaleMax);

    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scaleX, beamY + 14);
    ctx.lineTo(scaleX, beamY + 28);
    ctx.stroke();

    const dialY = beamY + 50;
    const dialR = 22;
    ctx.fillStyle = '#b88628';
    ctx.beginPath();
    ctx.arc(scaleX, dialY, dialR + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f0dc';
    ctx.beginPath();
    ctx.arc(scaleX, dialY, dialR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3b3228';
    ctx.lineWidth = 1.5;
    for (let t = 0; t < 12; t++) {
      const ang = -Math.PI / 2 + (t / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(scaleX + Math.cos(ang) * (dialR - 5), dialY + Math.sin(ang) * (dialR - 5));
      ctx.lineTo(scaleX + Math.cos(ang) * (dialR - 1), dialY + Math.sin(ang) * (dialR - 1));
      ctx.stroke();
    }

    const needleAng = -Math.PI / 2 + dialRatio * Math.PI * 1.85;
    ctx.strokeStyle = '#d93838';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(scaleX, dialY);
    ctx.lineTo(scaleX + Math.cos(needleAng) * (dialR - 4), dialY + Math.sin(needleAng) * (dialR - 4));
    ctx.stroke();
    ctx.fillStyle = '#2b241d';
    ctx.beginPath();
    ctx.arc(scaleX, dialY, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1d2733';
    ctx.fillRect(scaleX - 36, dialY + dialR + 4, 72, 16);
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(scaleX - 36, dialY + dialR + 4, 72, 16);
    ctx.fillStyle = '#ffe57f';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(formatWeight(weightKg), scaleX, dialY + dialR + 16);

    const hookTop = dialY + dialR + 20;
    const hookY = hookTop + 14;
    ctx.strokeStyle = '#cbd2d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scaleX, hookTop);
    ctx.lineTo(scaleX, hookY);
    ctx.arc(scaleX - 4, hookY + 4, 4, 0, Math.PI, false);
    ctx.stroke();

    // Near-photorealistic Hanging Fish proportionally scaled to length!
    const targetLenPx = Math.max(40, Math.min(132, 28 + Math.sqrt(Math.max(4, fish.cm || 15)) * 7.8));
    ctx.save();
    ctx.translate(scaleX, hookY + 8 + Math.round(targetLenPx * 0.48));
    ctx.rotate(Math.PI / 2);
    drawRealisticCreature(ctx, fish, 0, 0, targetLenPx, targetLenPx * 0.68);
    ctx.restore();

    // Weathered Old Fisherman standing proudly next to the scale
    ctx.imageSmoothingEnabled = false;
    drawOldFisherman(ctx, px0 + 122, dockY + 8, 4);

    ctx.fillStyle = '#7a5230';
    ctx.fillRect(px0 + 16, dockY - 22, 34, 24);
    ctx.strokeStyle = '#4a2e18';
    ctx.lineWidth = 2;
    ctx.strokeRect(px0 + 16, dockY - 22, 34, 24);

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    ctx.fillStyle = 'rgba(255, 196, 102, 0.85)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`📷 ${dateStr.toUpperCase()}`, px0 + 8, py0 + ph - 8);
    ctx.restore();

    // Polaroid Caption
    ctx.fillStyle = '#242933';
    ctx.font = 'bold 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const titleLine = `${fish.shiny ? '✨ ' : ''}${sp.name}${fish.trophy ? ' ★' : ''}${mut ? ` (${mut.name})` : ''}`;
    ctx.fillText(titleLine, W / 2, py0 + ph + 28);

    ctx.fillStyle = '#5a6573';
    ctx.font = '600 12px monospace';
    const subLine = `${captainName || 'Capt. Cozy'}  ·  ${rar.label.toUpperCase()}  ·  ${fish.cm}cm  ·  ${formatWeight(weightKg)}`;
    ctx.fillText(subLine, W / 2, py0 + ph + 50);
  }

  return {
    renderHdFish,
    renderTrophyPhoto
  };
})();
