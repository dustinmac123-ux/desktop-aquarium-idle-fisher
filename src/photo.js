// ============================================================================
// Abyssal Trawler — High-Def Fish Preview & Old Fisherman Scale Trophy Photo
// Renders a crisp Polaroid of a weathered old fisherman standing proudly next
// to your fish hanging from a working, accurately-scaled brass dock scale!
// ============================================================================

window.FISH_PHOTO = (() => {
  const { RARITIES, getSpeciesById, getMutationById } = window.FISH_DATA;
  const SPRITES = window.SPRITES;

  // Render a high-def enlarged preview of the fish onto a target canvas
  function renderHdFish(canvas, fish) {
    if (!canvas || !fish) return;
    const sp = getSpeciesById(fish.speciesId);
    if (!sp) return;
    const rar = RARITIES[sp.rarity] || RARITIES.common;
    const mut = getMutationById(fish.mutation);

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    // Rich deep-water caustic backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, '#184266');
    bg.addColorStop(1, '#071424');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal light rays
    ctx.save();
    ctx.fillStyle = 'rgba(150, 230, 255, 0.06)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 55, 0);
      ctx.lineTo(44 + i * 55, 0);
      ctx.lineTo(14 + i * 55, h);
      ctx.lineTo(-10 + i * 55, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Glowing aura matching mutation / shiny / tier
    const glowColor = mut ? mut.color : (fish.shiny ? '#ffe57f' : rar.color);
    const aura = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, Math.min(w, h) * 0.44);
    aura.addColorStop(0, glowColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // High-res crisp pixel sprite (scale 6!)
    const hiSprite = SPRITES.getFishCanvas(sp.id, 0, 6, !!fish.shiny);
    if (hiSprite) {
      const maxW = w - 24;
      const maxH = h - 24;
      const ratio = Math.min(1, maxW / hiSprite.width, maxH / hiSprite.height);
      const dw = Math.round(hiSprite.width * ratio);
      const dh = Math.round(hiSprite.height * ratio);
      ctx.drawImage(hiSprite, Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
    }

    // Shiny / mutation sparkles
    if (fish.shiny || mut) {
      ctx.fillStyle = fish.shiny ? '#fff3a8' : mut.color;
      const pts = [[24, 24], [w - 28, 22], [32, h - 22], [w - 22, h - 26], [w * 0.52, 16]];
      for (const [px, py] of pts) {
        ctx.fillRect(Math.round(px) - 3, Math.round(py), 7, 1);
        ctx.fillRect(Math.round(px), Math.round(py) - 3, 1, 7);
      }
    }
  }

  // Draw a charming weathered old fisherman in pixel-art style on the dock
  function drawOldFisherman(ctx, baseX, floorY, p) {
    // Helper for crisp pixel blocks
    const px = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(baseX + x * p), Math.round(floorY - y * p), Math.round(w * p), Math.round(h * p));
    };

    // Rubber boots
    px(-6, 4, 5, 4, '#242b33');
    px(1,  4, 5, 4, '#242b33');
    px(-6, 1, 6, 1, '#15191f');
    px(1,  1, 6, 1, '#15191f');

    // Wader overalls / trousers
    px(-5, 11, 4, 7, '#2d4a66');
    px(1,  11, 4, 7, '#2d4a66');
    px(-5, 12, 10, 2, '#22384d');

    // Yellow rain slicker / fisherman coat
    px(-7, 22, 14, 11, '#e8a838');
    px(-6, 22, 12, 10, '#f5be49');
    px(-1, 21, 2, 9, '#c7831e'); // coat buttons placket
    // Pocket & cuff details
    px(-5, 16, 3, 2, '#d49022');
    px(2,  16, 3, 2, '#d49022');

    // Left arm resting on hip
    px(-10, 20, 3, 7, '#e8a838');
    px(-9,  14, 3, 2, '#f0be99'); // hand

    // Right arm proudly pointing toward the hanging fish!
    px(7,  20, 6, 3, '#e8a838');
    px(13, 20, 3, 2, '#f0be99'); // pointing hand

    // Head & weathered face
    px(-4, 29, 8, 7, '#f0be99');
    px(-3, 27, 2, 1, '#d97b7b'); // rosy cheek
    px(2,  27, 2, 1, '#d97b7b');
    // Twinkling eyes
    px(-2, 28, 1, 1, '#1c2430');
    px(2,  28, 1, 1, '#1c2430');

    // Bushy white fisherman beard & mustache
    px(-5, 25, 10, 3, '#e6eef5');
    px(-4, 23, 8,  2, '#ffffff');
    px(-3, 21, 6,  2, '#d3dfe8');
    // Proud grin peeking through beard
    px(-1, 25, 3, 1, '#8c4444');

    // Classic yellow sou'wester fisherman hat
    px(-7, 30, 14, 2, '#d49022'); // brim
    px(-5, 34, 10, 4, '#f5be49'); // crown
    px(-5, 31, 10, 1, '#b87114'); // hatband
  }

  // Render the full Trophy Dock Polaroid Photo (480x390)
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
    ctx.imageSmoothingEnabled = false;

    // 1. Classic Polaroid White Paper Frame
    ctx.fillStyle = '#f5f2e9';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#d6cfc0';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);

    // Photo inner viewport
    const px0 = 18, py0 = 18, pw = W - 36, ph = 296;
    ctx.save();
    ctx.beginPath();
    ctx.rect(px0, py0, pw, ph);
    ctx.clip();

    // 2. Warm Harbor Sunset Sky
    const sky = ctx.createLinearGradient(0, py0, 0, py0 + ph * 0.68);
    sky.addColorStop(0, '#1a2a4c');
    sky.addColorStop(0.55, '#59416e');
    sky.addColorStop(0.85, '#c96f5b');
    sky.addColorStop(1, '#f2b872');
    ctx.fillStyle = sky;
    ctx.fillRect(px0, py0, pw, ph);

    // Setting pixel sun over the harbor
    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.arc(px0 + pw * 0.78, py0 + ph * 0.56, 26, 0, Math.PI * 2);
    ctx.fill();

    // Distant ocean water & horizon shimmer
    const seaY = py0 + Math.round(ph * 0.62);
    const sea = ctx.createLinearGradient(0, seaY, 0, py0 + ph);
    sea.addColorStop(0, '#1b4769');
    sea.addColorStop(1, '#0b1e33');
    ctx.fillStyle = sea;
    ctx.fillRect(px0, seaY, pw, ph - (seaY - py0));

    // Sun shimmer on waves
    ctx.fillStyle = 'rgba(255, 224, 140, 0.45)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(px0 + pw * 0.72 - i * 4, seaY + 6 + i * 7, 44 - i * 4, 3);
    }

    // Wooden Harbor Pier Floor
    const dockY = py0 + ph - 52;
    ctx.fillStyle = '#6e472b';
    ctx.fillRect(px0, dockY, pw, 52);
    ctx.fillStyle = '#52321b';
    for (let x = px0; x < px0 + pw; x += 28) {
      ctx.fillRect(x, dockY, 2, 52);
    }
    ctx.fillStyle = '#8c5d3c';
    ctx.fillRect(px0, dockY, pw, 5);

    // Wooden Scale Gantry Frame (right half of dock)
    const gantryLeft = px0 + 210;
    const gantryRight = px0 + 408;
    const beamY = py0 + 30;
    const scaleX = Math.round((gantryLeft + gantryRight) / 2);

    // Vertical timber posts
    ctx.fillStyle = '#5c381f';
    ctx.fillRect(gantryLeft, beamY, 14, dockY - beamY + 4);
    ctx.fillRect(gantryRight - 14, beamY, 14, dockY - beamY + 4);
    ctx.fillStyle = '#7d4f2e';
    ctx.fillRect(gantryLeft + 2, beamY, 4, dockY - beamY + 4);
    ctx.fillRect(gantryRight - 12, beamY, 4, dockY - beamY + 4);
    // Top crossbeam
    ctx.fillStyle = '#5c381f';
    ctx.fillRect(gantryLeft - 10, beamY, gantryRight - gantryLeft + 20, 14);
    ctx.fillStyle = '#875735';
    ctx.fillRect(gantryLeft - 10, beamY + 2, gantryRight - gantryLeft + 20, 4);

    // 3. Accurate Brass Hanging Dock Scale!
    const weightKg = typeof fish.weightKg === 'number' ? fish.weightKg : 0.2;
    // Choose an accurate scale range so the dial needle reads meaningfully for any fish weight
    const scaleMax = weightKg <= 1 ? 1 : weightKg <= 10 ? 10 : weightKg <= 50 ? 50 : weightKg <= 150 ? 150 : 500;
    const dialRatio = Math.min(1, weightKg / scaleMax);

    // Chain from top beam to brass dial
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scaleX, beamY + 14);
    ctx.lineTo(scaleX, beamY + 28);
    ctx.stroke();

    // Brass circular spring scale dial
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

    // Tick marks around dial
    ctx.strokeStyle = '#3b3228';
    ctx.lineWidth = 1.5;
    for (let t = 0; t < 12; t++) {
      const ang = -Math.PI / 2 + (t / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(scaleX + Math.cos(ang) * (dialR - 5), dialY + Math.sin(ang) * (dialR - 5));
      ctx.lineTo(scaleX + Math.cos(ang) * (dialR - 1), dialY + Math.sin(ang) * (dialR - 1));
      ctx.stroke();
    }

    // Accurate red needle pointing to exact weight ratio on dial!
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

    // Scale max-capacity label + exact digital/brass weight plate right below dial
    ctx.fillStyle = '#1d2733';
    ctx.fillRect(scaleX - 36, dialY + dialR + 4, 72, 16);
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(scaleX - 36, dialY + dialR + 4, 72, 16);
    ctx.fillStyle = '#ffe57f';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(formatWeight(weightKg), scaleX, dialY + dialR + 16);

    // Hook below weight plate
    const hookTop = dialY + dialR + 20;
    const hookY = hookTop + 14;
    ctx.strokeStyle = '#cbd2d9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scaleX, hookTop);
    ctx.lineTo(scaleX, hookY);
    ctx.arc(scaleX - 4, hookY + 4, 4, 0, Math.PI, false);
    ctx.stroke();

    // 4. Hanging Fish — Proportionally Scaled to its Actual Length (cm) vs the Fisherman!
    // Old fisherman is ~136px tall (~170cm), so scale fish cleanly from tiny 28px up to massive 135px!
    const fishSprite = SPRITES.getFishCanvas(sp.id, 0, 6, !!fish.shiny);
    if (fishSprite) {
      const targetLenPx = Math.max(30, Math.min(138, 22 + Math.sqrt(Math.max(4, fish.cm || 15)) * 8.2));
      const aspect = fishSprite.height / Math.max(1, fishSprite.width);
      const drawW = Math.round(targetLenPx);
      const drawH = Math.round(targetLenPx * aspect);

      // Subtle tier/mutation glow behind hanging fish
      const glowColor = mut ? mut.color : (fish.shiny ? '#ffe57f' : rar.color);
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(scaleX, hookY + 8 + drawW * 0.48, Math.max(24, drawW * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Rotate 90 degrees so fish hangs vertically by its tail from the scale hook!
      ctx.save();
      ctx.translate(scaleX, hookY + 8 + Math.round(drawW / 2));
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(fishSprite, Math.round(-drawW / 2), Math.round(-drawH / 2), drawW, drawH);
      ctx.restore();
    }

    // 5. Weathered Old Fisherman standing proudly next to the scale!
    drawOldFisherman(ctx, px0 + 122, dockY + 8, 4);

    // Small wooden crate & bucket prop on far left of dock
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(px0 + 16, dockY - 22, 34, 24);
    ctx.strokeStyle = '#4a2e18';
    ctx.lineWidth = 2;
    ctx.strokeRect(px0 + 16, dockY - 22, 34, 24);

    // Subtle vintage photo vignette & date stamp inside photo
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    ctx.fillStyle = 'rgba(255, 196, 102, 0.85)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`📷 ${dateStr.toUpperCase()}`, px0 + 8, py0 + ph - 8);

    ctx.restore(); // end inner photo clip

    // 6. Polaroid Bottom Handwritten-Style Caption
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
