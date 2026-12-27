// ============================================================================
// Abyssal Trawler — Desktop Aquarium Idle-Fisher Core Engine & UI
// ============================================================================

(() => {
  const { ZONES, TIER_ORDER, RARITIES, SPECIES, BOATS, UPGRADE_GROUPS, UPGRADES, SKILL_BRANCHES, SKILLS, MUTATIONS, CHUM_TIERS, TRAP_TIERS, MOVE_DISCS, DECOR_TIERS, DECORATIONS, TANK_THEMES, SAILORS, getSpeciesById, getBoatById, getMutationById, getChumById, getTrapById, getUpgradeCost } = window.FISH_DATA;
  const SPRITES = window.SPRITES;
  const AUDIO = window.COZY_AUDIO;

  const SAVE_KEY = 'abyssal_trawler_save_v1';

  // Strict HTML escaping for any user-entered or Bottle-Mail-decoded text
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---- Persistent State ----
  function defaultState() {
    return {
      captainName: 'Capt. Cozy',
      coins: 45,
      zoneIndex: 0,
      upgrades: { net: 0, winch: 0, engine: 0, lantern: 0, tankCap: 0, bucketCap: 0, market: 0, incubator: 0, dojo: 0 },
      skills: [],        // Array of unlocked skill IDs
      bucket: [],        // Array of fish instances
      tank: [],          // Array of fish instances swimming in aquarium
      placedDecor: [     // Starter cozy kelp & coral
        { uid: 'd_init_1', id: 'kelp', xNorm: 0.18 },
        { uid: 'd_init_2', id: 'coral', xNorm: 0.78 }
      ],
      ownedThemes: ['sand'],
      activeTheme: 'sand',
      ownedBoats: ['trawler'],
      activeBoat: 'trawler',
      traps: [],         // Up to 6 deployed seabed traps: { uid, tierId, xNorm, readyAt }
      decorTierUnlocked: 1,
      activeChum: 'basic',
      chumStock: {},     // chumId -> remaining uses (basic is infinite)
      ownedDiscs: [],    // Unlocked reusable TM & HM IDs
      trStock: {},       // Single-use TR ID -> remaining count
      discovered: {},    // speciesId -> { count, maxCm, shiny }
      sailorOffers: [],
      lastOfferRefresh: 0,
      lastSaveTime: Date.now(),
      stripMode: true,
      audioEnabled: false,
      totalCaught: 0,
      battleWins: 0,
      battleStreak: 0,
      eggs: [],
      totalHatched: 0
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = Object.assign(defaultState(), parsed);
      merged.upgrades = Object.assign(defaultState().upgrades, parsed.upgrades || {});
      if (!Array.isArray(merged.skills)) merged.skills = [];
      if (!merged.chumStock || typeof merged.chumStock !== 'object') merged.chumStock = {};
      if (!Array.isArray(merged.ownedDiscs)) merged.ownedDiscs = [];
      if (!merged.trStock || typeof merged.trStock !== 'object') merged.trStock = {};
      if (!Array.isArray(merged.ownedBoats) || merged.ownedBoats.length === 0) merged.ownedBoats = ['trawler'];
      if (!merged.activeBoat) merged.activeBoat = 'trawler';
      if (!Array.isArray(merged.traps)) merged.traps = [];
      return merged;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    state.lastSaveTime = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch { /* ignore quota errors */ }
  }

  // ---- Derived Stats & Skill Points ----
  function hasSkill(id) {
    return Array.isArray(state.skills) && state.skills.includes(id);
  }

  function getTotalSkillPointsEarned() {
    const fromCatches = Math.floor((state.totalCaught || 0) / 25);
    const fromGuide   = Math.floor(Object.keys(state.discovered || {}).length / 3);
    const fromBattles = Math.floor((state.battleWins || 0) / 2);
    const fromHatches = Math.floor((state.totalHatched || 0) / 2);
    return 1 + fromCatches + fromGuide + fromBattles + fromHatches; // Start with 1 starter SP!
  }

  function getSpentSkillPoints() {
    return (state.skills || []).reduce((sum, id) => {
      const sk = SKILLS.find(x => x.id === id);
      return sum + (sk ? sk.cost : 0);
    }, 0);
  }

  function getAvailableSkillPoints() {
    return Math.max(0, getTotalSkillPointsEarned() - getSpentSkillPoints());
  }

  function getTankCapacity() {
    return 6 + (state.upgrades.tankCap || 0) * 2;
  }

  function getBucketCapacity() {
    return 50 + (state.upgrades.bucketCap || 0) * 20;
  }

  function getWeightValueMult(fish) {
    const sp = getSpeciesById(fish.speciesId);
    if (!sp) return 1.0;
    const w = ensureFishWeight(fish);
    const avgCm = (sp.minCm + sp.maxCm) * 0.5;
    const avgKg = calcFishWeightKg(sp.id, avgCm, null, 1.0);
    const rel = Math.max(0.25, w / Math.max(0.01, avgKg));
    // Heavier-than-average catches & heavy species earn higher sale prices
    const relBonus = 0.72 + 0.36 * Math.pow(rel, 0.72);
    const massBonus = Math.log10(1 + w) * 0.12;
    return Math.max(0.75, relBonus + massBonus);
  }

  function getEquippedBoat() {
    return getBoatById(state.activeBoat || 'trawler');
  }

  function getSellValue(fish) {
    const marketMult = 1 + (state.upgrades.market || 0) * 0.15;
    const sp = getSpeciesById(fish.speciesId);
    const mut = getMutationById(fish.mutation);
    const trashMult = (sp && sp.rarity === 'trash' && hasSkill('trash_gold')) ? 3.0 : 1.0;
    const weightMult = getWeightValueMult(fish);
    const boatMult = getEquippedBoat().sellMult || 1.0;
    return Math.max(1, Math.round((fish.value || 1) * weightMult * marketMult * trashMult * boatMult * (mut ? mut.sellMult : 1)));
  }

  function getDecorBonusMult() {
    let bonus = 0;
    for (const d of state.placedDecor) {
      const info = DECORATIONS.find(x => x.id === d.id);
      if (info) bonus += info.bonusVal;
    }
    return 1 + bonus;
  }

  function getTankIncomePerMin() {
    let base = 0;
    for (const f of state.tank) {
      const sp = getSpeciesById(f.speciesId);
      if (!sp) continue;
      const mut = getMutationById(f.mutation);
      let inc = sp.tankIncome;
      if (f.shiny) inc *= 2.0;
      if (f.trophy) inc *= 1.35;
      if (mut) inc *= mut.tankMult;
      base += inc;
    }
    const tankLevelMult = 1 + (state.upgrades.tankCap || 0) * 0.12;
    const skillMult = hasSkill('tank_aura') ? 1.25 : 1.0;
    const boatMult = getEquippedBoat().tankMult || 1.0;
    return Math.round(base * getDecorBonusMult() * tankLevelMult * skillMult * boatMult);
  }

  function getActiveWaterChum() {
    if (chumSpots.length === 0) return null;
    let best = getChumById(chumSpots[0].chumId);
    for (const spot of chumSpots) {
      const c = getChumById(spot.chumId);
      if (c.rarityBoost > best.rarityBoost) best = c;
    }
    return best;
  }

  function getMutationChance() {
    const waterChum = getActiveWaterChum();
    return 0.08 + ((state.upgrades.lantern || 0) >= 4 ? 0.03 : 0) + (hasSkill('mutagen') ? 0.05 : 0) + (getEquippedBoat().mutBonus || 0) + (waterChum ? waterChum.mutBonus : 0);
  }

  function rollRandomMutation() {
    return MUTATIONS[Math.floor(Math.random() * MUTATIONS.length)].id;
  }

  function mutBadgeHtml(mutId) {
    const m = getMutationById(mutId);
    if (!m) return '';
    return `<span class="mut-badge" style="color:${m.color}; border-color:${m.color}" title="${m.desc}">🧬 ${m.name}</span>`;
  }

  function getNetRadius() {
    return 24 + (state.upgrades.net || 0) * 5 + (getEquippedBoat().netBonus || 0);
  }

  function getBoatSpeed() {
    return Math.round((32 + (state.upgrades.engine || 0) * 8) * (getEquippedBoat().speedMult || 1));
  }

  function getShinyChance() {
    const waterChum = getActiveWaterChum();
    return 0.04 + (state.upgrades.lantern || 0) * 0.02 + (hasSkill('shiny_genes') ? 0.04 : 0) + (getEquippedBoat().shinyBonus || 0) + (waterChum ? waterChum.shinyBonus : 0);
  }

  // ---- Fish Weight Helpers ----
  function calcFishWeightKg(speciesId, cm, mutation, variance = null) {
    const sp = getSpeciesById(speciesId);
    const v = variance !== null ? variance : (0.85 + Math.random() * 0.35);
    // Cubic length-to-weight scaling tuned for realistic fish weights (grams to hundreds of kg)
    const baseDensity = (sp && sp.rarity === 'trash') ? 0.000045 : 0.000018;
    let kg = Math.pow(Math.max(2, cm), 2.75) * baseDensity * v;
    if (mutation === 'colossal') kg *= 2.2;
    else if (mutation === 'miniature') kg *= 0.35;
    else if (mutation === 'spectral') kg *= 0.25;
    else if (mutation === 'armored' || mutation === 'gilded' || mutation === 'crystalline') kg *= 1.35;
    return Math.max(0.01, Math.round(kg * 100) / 100);
  }

  function ensureFishWeight(fish) {
    if (!fish) return 0.1;
    if (typeof fish.weightKg !== 'number' || isNaN(fish.weightKg)) {
      fish.weightKg = calcFishWeightKg(fish.speciesId, fish.cm || 12, fish.mutation, 1.0);
    }
    return fish.weightKg;
  }

  function formatWeight(kg) {
    const w = typeof kg === 'number' && !isNaN(kg) ? kg : 0.1;
    if (w < 1) return `${Math.max(1, Math.round(w * 1000))}g`;
    if (w < 100) return `${w.toFixed(2)}kg`;
    return `${w.toFixed(1)}kg`;
  }

  // ---- Fish Factory ----
  function createFishInstance(speciesId, opts = {}) {
    const sp = getSpeciesById(speciesId);
    const ratio = opts.ratio !== undefined ? opts.ratio : Math.random();
    const trophy = opts.trophy !== undefined ? opts.trophy : ratio > 0.88;
    const shiny = opts.shiny !== undefined ? opts.shiny : Math.random() < getShinyChance();
    let mutation = opts.mutation !== undefined
      ? opts.mutation
      : (sp.rarity !== 'trash' && Math.random() < getMutationChance() ? rollRandomMutation() : null);

    let cm = Math.round((sp.minCm + (sp.maxCm - sp.minCm) * ratio) * 10) / 10;
    if (mutation === 'colossal') cm = Math.round(cm * 1.35 * 10) / 10;
    if (mutation === 'miniature') cm = Math.max(1.5, Math.round(cm * 0.65 * 10) / 10);

    const weightKg = opts.weightKg !== undefined
      ? opts.weightKg
      : calcFishWeightKg(speciesId, cm, mutation);

    let value = Math.round(sp.baseValue * (0.85 + ratio * 0.45));
    if (trophy) value = Math.round(value * 1.45);
    if (shiny) value = Math.round(value * 2.5);

    return {
      uid: 'f_' + Math.random().toString(36).slice(2, 10),
      speciesId,
      cm,
      weightKg,
      trophy,
      shiny,
      mutation,
      value,
      fromCaptain: opts.fromCaptain || null,
      caughtAt: Date.now()
    };
  }

  function recordDiscovery(fish) {
    const w = ensureFishWeight(fish);
    const prev = state.discovered[fish.speciesId] || { count: 0, maxCm: 0, maxKg: 0, shiny: false };
    prev.count += 1;
    if (fish.cm > prev.maxCm) prev.maxCm = fish.cm;
    if (w > (prev.maxKg || 0)) prev.maxKg = w;
    if (fish.shiny) prev.shiny = true;
    state.discovered[fish.speciesId] = prev;
  }

  function getTier(rarityId) {
    return RARITIES[rarityId] || RARITIES.common;
  }

  function tierBadgeHtml(rarityId) {
    const r = getTier(rarityId);
    const extra = r.id === 'divine' ? ' tier-divine' : r.id === 'legendary' ? ' tier-legendary' : '';
    return `<span class="tier-badge${extra}" style="color:${r.color}; background:${r.bg}">${r.label}</span>`;
  }

  function rollSpeciesForZone(zoneIdx) {
    const zone = ZONES[zoneIdx] || ZONES[0];
    const pool = SPECIES.filter(s => s.zone === zone.id);
    const netLvl = state.upgrades.net || 0;
    const lureLvl = state.upgrades.lantern || 0;
    const waterChum = getActiveWaterChum();
    const chumBoost = waterChum ? waterChum.rarityBoost : 0;
    const chumDivBoost = waterChum ? waterChum.divineBoost : 0;
    const bloodBoost = bloodEvent.active ? 0.85 : 0;
    const boatLuck = getEquippedBoat().luckBonus || 0;
    const luckBoost = netLvl * 0.22 + lureLvl * 0.12 + chumBoost + bloodBoost + boatLuck;

    let totalW = 0;
    const weighted = pool.map(sp => {
      let w = getTier(sp.rarity).weight;
      if (sp.rarity === 'trash')     w *= Math.max(0.15, 1 - netLvl * 0.10 - chumBoost * 0.25);
      if (sp.rarity === 'uncommon')  w *= (1 + luckBoost * 0.25);
      if (sp.rarity === 'rare')      w *= (1 + luckBoost * 0.55);
      if (sp.rarity === 'epic')      w *= (1 + luckBoost * 0.90);
      if (sp.rarity === 'legendary') w *= (1 + luckBoost * 1.35 + chumDivBoost * 0.6) * (hasSkill('divine_luck') ? 1.65 : 1);
      if (sp.rarity === 'divine')    w *= (1 + luckBoost * 1.90 + chumDivBoost) * (hasSkill('divine_luck') ? 1.65 : 1);
      totalW += w;
      return { sp, w };
    });

    let r = Math.random() * totalW;
    for (const item of weighted) {
      r -= item.w;
      if (r <= 0) return item.sp;
    }
    return pool[0];
  }

  // ---- Offline Progress ----
  function checkOfflineProgress() {
    const elapsedSec = Math.floor((Date.now() - (state.lastSaveTime || Date.now())) / 1000);
    if (elapsedSec < 90) return; // Only show if away >= 1.5 min
    const cappedSec = Math.min(elapsedSec, 8 * 3600);
    const catches = Math.min(25, Math.max(1, Math.floor(cappedSec / Math.max(18, 42 - state.upgrades.engine * 3))));
    const tankCoins = Math.floor((getTankIncomePerMin() / 60) * cappedSec);

    let earned = tankCoins;
    for (let i = 0; i < catches; i++) {
      const sp = rollSpeciesForZone(state.zoneIndex);
      const fish = createFishInstance(sp.id);
      recordDiscovery(fish);
      state.totalCaught++;
      if (state.bucket.length < 40) {
        state.bucket.unshift(fish);
      } else {
        earned += fish.value;
      }
    }
    state.coins += earned;

    const mins = Math.round(cappedSec / 60);
    const modal = document.getElementById('offline-modal');
    const txt = document.getElementById('offline-text');
    txt.innerHTML = `While you were away for <strong>${mins} min</strong>, your trawler netted <strong>${catches} deep-sea fish</strong> and your aquarium earned <strong>🐚 ${earned}</strong>!`;
    modal.classList.remove('hidden');
  }

  // ---- Wandering Sailor NPC Trades ----
  function refreshSailorOffers(force = false) {
    const now = Date.now();
    if (!force && state.sailorOffers.length === 3 && (now - state.lastOfferRefresh) < 10 * 60 * 1000) {
      return;
    }
    state.lastOfferRefresh = now;
    const offers = [];
    const maxZone = state.upgrades.winch;

    for (let i = 0; i < 3; i++) {
      const sailor = SAILORS[(i + Math.floor(now / 60000)) % SAILORS.length];
      // Request a species from unlocked zones
      const unlockedSpecies = SPECIES.filter(s => ZONES.findIndex(z => z.id === s.zone) <= maxZone);
      const wantSp = unlockedSpecies[Math.floor(Math.random() * unlockedSpecies.length)];

      // Reward: either a rarer fish (Rare/Epic/Legendary) or a bonus coin bundle
      const rewardPool = unlockedSpecies.filter(s => s.id !== wantSp.id && ['uncommon', 'rare', 'epic', 'legendary'].includes(s.rarity));
      const rewardSp = rewardPool.length ? rewardPool[Math.floor(Math.random() * rewardPool.length)] : wantSp;
      const rewardShiny = Math.random() < 0.25;

      offers.push({
        id: 'off_' + Math.random().toString(36).slice(2, 8),
        sailorId: sailor.id,
        wantSpeciesId: wantSp.id,
        rewardType: i === 2 ? 'coins' : 'fish',
        rewardSpeciesId: rewardSp.id,
        rewardShiny,
        rewardCoins: Math.round(wantSp.baseValue * 2.6 + 40),
        completed: false
      });
    }
    state.sailorOffers = offers;
  }

  // ---- Bottle Mail (Shareable Friend Trade Codes) ----
  function encodeBottleCode(fish) {
    const payload = {
      v: 1,
      s: fish.speciesId,
      c: fish.cm,
      w: ensureFishWeight(fish),
      t: fish.trophy ? 1 : 0,
      y: fish.shiny ? 1 : 0,
      m: fish.mutation || '',
      f: (state.captainName || 'Capt. Cozy').slice(0, 18)
    };
    const json = JSON.stringify(payload);
    // Simple checksum
    let sum = 0;
    for (let i = 0; i < json.length; i++) sum = (sum * 31 + json.charCodeAt(i)) % 9973;
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/=+$/, '');
    return `FISH-${sum.toString(36).toUpperCase()}-${b64}`;
  }

  function decodeBottleCode(codeStr) {
    const clean = (codeStr || '').trim();
    if (clean.length > 600) return { error: 'Bottle Mail code is too long.' };
    const parts = clean.split('-');
    if (parts.length < 3 || parts[0] !== 'FISH') return { error: 'Invalid Bottle Mail format. Codes start with FISH-...' };
    const chk = parts[1];
    const b64 = parts.slice(2).join('-');
    try {
      const json = decodeURIComponent(escape(atob(b64)));
      let sum = 0;
      for (let i = 0; i < json.length; i++) sum = (sum * 31 + json.charCodeAt(i)) % 9973;
      if (sum.toString(36).toUpperCase() !== chk) {
        return { error: 'Bottle Mail checksum mismatch — code may be incomplete.' };
      }
      const p = JSON.parse(json);
      if (!p || typeof p !== 'object') return { error: 'Malformed Bottle Mail payload.' };
      const sp = getSpeciesById(p.s);
      if (!sp) return { error: 'Unknown fish species in Bottle Mail.' };

      const safeCm = (typeof p.c === 'number' && isFinite(p.c))
        ? Math.max(0.5, Math.min(2000, Math.round(p.c * 10) / 10))
        : sp.minCm;
      const safeWeight = (typeof p.w === 'number' && isFinite(p.w) && p.w > 0)
        ? Math.max(0.01, Math.min(10000, Math.round(p.w * 100) / 100))
        : undefined;
      const safeMutation = (typeof p.m === 'string' && getMutationById(p.m)) ? p.m : null;
      const safeSender = (typeof p.f === 'string' ? p.f.trim().slice(0, 24) : '') || 'A Friend';

      const ratio = Math.max(0, Math.min(1, (safeCm - sp.minCm) / Math.max(1, sp.maxCm - sp.minCm)));
      const fish = createFishInstance(p.s, {
        ratio,
        trophy: !!p.t,
        shiny: !!p.y,
        mutation: safeMutation,
        weightKg: safeWeight,
        fromCaptain: safeSender
      });
      fish.cm = safeCm;
      return { fish };
    } catch {
      return { error: 'Could not unwrap Bottle Mail code.' };
    }
  }

  // ---- Canvas Setup & Live Simulation ----
  const oceanCanvas = document.getElementById('ocean-canvas');
  const oceanCtx = oceanCanvas.getContext('2d');
  const tankCanvas = document.getElementById('tank-canvas');
  const tankCtx = tankCanvas.getContext('2d');

  let oceanW = 600, oceanH = 260;
  let tankW = 450, tankH = 260;

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const or = oceanCanvas.getBoundingClientRect();
    oceanW = Math.max(200, Math.floor(or.width));
    oceanH = Math.max(140, Math.floor(or.height));
    oceanCanvas.width = Math.floor(oceanW * dpr);
    oceanCanvas.height = Math.floor(oceanH * dpr);
    oceanCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    oceanCtx.imageSmoothingEnabled = false;

    const tr = tankCanvas.getBoundingClientRect();
    tankW = Math.max(180, Math.floor(tr.width));
    tankH = Math.max(140, Math.floor(tr.height));
    tankCanvas.width = Math.floor(tankW * dpr);
    tankCanvas.height = Math.floor(tankH * dpr);
    tankCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tankCtx.imageSmoothingEnabled = false;

    // Keep existing ocean fish below the waterline and tank fish inside bounds
    const waterTop = Math.floor(oceanH * 0.28);
    for (const f of oceanFish) {
      f.baseY = Math.max(waterTop + 24, Math.min(oceanH - 24, f.baseY));
      f.y = Math.max(waterTop + 24, Math.min(oceanH - 24, f.y));
    }
    for (const a of tankFishActors) {
      a.x = Math.max(26, Math.min(tankW - 26, a.x));
      a.y = Math.max(32, Math.min(tankH - 56, a.y));
    }
  }

  window.addEventListener('resize', resizeCanvases);

  // Simulation entities
  const boat = {
    x: 120,
    dir: 1,
    bobPhase: 0,
    netX: 100,
    netY: 160,
    haulCooldown: 0
  };

  let oceanFish = [];
  let chumSpots = [];
  let oceanParticles = [];
  let tankFishActors = [];
  let tankParticles = [];
  let simTime = 0;
  let coinAccumulator = 0;
  let autoChumTimer = 10;
  let chumCooldown = 0;       // Remaining cooldown seconds before next manual chum drop
  let lastChumUiSec = -1;

  // Random "Blood Tide Frenzy" Event (Crimson sky + continuous rapid net haul!)
  let bloodEvent = {
    active: false,
    remaining: 0,
    blend: 0,                                  // 0..1 smooth sky/water red tint
    nextIn: 95 + Math.random() * 115,          // Random 1.5–3.5 min until first event
    frenzyCatchTimer: 0
  };
  const eventBannerEl = document.getElementById('ui-event-banner');

  function startBloodTideEvent(durationSec = 20) {
    bloodEvent.active = true;
    bloodEvent.remaining = durationSec;
    bloodEvent.frenzyCatchTimer = 0.25;
    AUDIO.playVictory();
    showInfoToast('🔴 <strong style="color:#ff5c77">BLOOD TIDE FRENZY!</strong> The sky turns crimson — your net is hauling nonstop!', '#ff5c77');
  }

  function spawnOceanFish() {
    const sp = rollSpeciesForZone(state.zoneIndex);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const waterTop = Math.floor(oceanH * 0.28);
    const y = waterTop + 26 + Math.random() * Math.max(40, oceanH - waterTop - 52);
    const shiny = Math.random() < getShinyChance();
    const mutation = (sp.rarity !== 'trash' && Math.random() < getMutationChance()) ? rollRandomMutation() : null;
    const baseSpeed = (18 + sp.speed * 26) * (0.85 + Math.random() * 0.35);
    oceanFish.push({
      speciesId: sp.id,
      x: dir === 1 ? -35 : oceanW + 35,
      y,
      baseY: y,
      vx: dir * baseSpeed,
      curVx: dir * baseSpeed,
      curVy: 0,
      dir,
      phase: Math.random() * Math.PI * 2,
      shiny,
      mutation
    });
  }

  function syncTankActors() {
    const existing = new Map(tankFishActors.map(a => [a.uid, a]));
    const next = [];
    for (const f of state.tank) {
      if (existing.has(f.uid)) {
        next.push(existing.get(f.uid));
      } else {
        const sp = getSpeciesById(f.speciesId);
        const dir = Math.random() < 0.5 ? 1 : -1;
        next.push({
          uid: f.uid,
          speciesId: f.speciesId,
          shiny: f.shiny,
          trophy: f.trophy,
          mutation: f.mutation || null,
          x: 40 + Math.random() * Math.max(60, tankW - 80),
          y: 38 + Math.random() * Math.max(40, tankH - 96),
          vx: dir * (14 + (sp ? sp.speed : 0.7) * 20),
          vy: (Math.random() - 0.5) * 8,
          dir,
          turnTimer: 2 + Math.random() * 4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    tankFishActors = next;
  }

  function updateChumPill() {
    const pill = document.getElementById('btn-chum-pill');
    if (!pill) return;
    if (state.activeChum !== 'basic' && (!state.chumStock[state.activeChum] || state.chumStock[state.activeChum] <= 0)) {
      state.activeChum = 'basic';
    }
    const ch = getChumById(state.activeChum);
    const qtyText = ch.id === 'basic' ? '∞' : `×${state.chumStock[ch.id] || 0}`;
    if (chumCooldown > 0) {
      const rem = Math.ceil(chumCooldown);
      pill.textContent = `⏳ ${ch.name} (${rem}s)`;
      pill.style.opacity = '0.72';
    } else {
      pill.textContent = `✨ ${ch.name} (${qtyText})`;
      pill.style.opacity = '1';
    }
    pill.style.color = ch.color;
    pill.style.borderColor = ch.color;
  }

  // ---- Seabed Trap Hauling (Crabs, Lobsters, Starfish, Urchins, etc.) ----
  const MAX_TRAPS = 6;

  function rollBottomDwellerForTrap(trapTier) {
    const pool = SPECIES.filter(s => {
      if (!s.bottomDweller && s.id !== 'moon_crab' && s.id !== 'giant_isopod' && s.id !== 'glass_shrimp') return false;
      const rank = getTier(s.rarity).rank;
      return rank >= trapTier.minRank && rank <= trapTier.maxRank;
    });
    const list = pool.length ? pool : SPECIES.filter(s => s.bottomDweller);
    // Slightly weight rarer creatures lower than common ones
    let totalW = 0;
    const weighted = list.map(sp => {
      const w = Math.max(1.5, getTier(sp.rarity).weight);
      totalW += w;
      return { sp, w };
    });
    let r = Math.random() * totalW;
    for (const item of weighted) {
      r -= item.w;
      if (r <= 0) return item.sp;
    }
    return list[0];
  }

  function collectTrap(trap) {
    const tier = getTrapById(trap.tierId);
    const count = tier.minCatch + Math.floor(Math.random() * (tier.maxCatch - tier.minCatch + 1));
    const bCap = getBucketCapacity();
    const caughtNames = [];
    let bestRarity = 'common';
    let bestRank = 0;

    for (let i = 0; i < count; i++) {
      const sp = rollBottomDwellerForTrap(tier);
      const shiny = Math.random() < (getShinyChance() + tier.shinyBonus);
      const mut = Math.random() < (getMutationChance() + tier.mutBonus) ? rollRandomMutation() : null;
      const fish = createFishInstance(sp.id, { shiny, mutation: mut });
      recordDiscovery(fish);
      state.totalCaught++;
      if (state.bucket.length < bCap) state.bucket.unshift(fish);
      else state.coins += getSellValue(fish);
      caughtNames.push(sp.name);
      const rk = getTier(sp.rarity).rank;
      if (rk > bestRank) { bestRank = rk; bestRarity = sp.rarity; }
    }

    trap.readyAt = Date.now() + tier.intervalSec * 1000;
    AUDIO.playCatch(bestRarity, bestRank >= 5);
    showInfoToast(
      `🪤 <strong style="color:${tier.color}">${tier.name}</strong> hauled <strong>${count} bottom dwellers</strong>! (${caughtNames.slice(0, 2).join(', ')}${count > 2 ? '…' : ''})`,
      tier.color
    );
    updateHudNumbers();
    saveState();
    return count;
  }

  // Click ocean to collect a ready seabed trap OR drop equipped tiered chum sparkle
  oceanCanvas.addEventListener('click', (e) => {
    const rect = oceanCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 1. Check if clicking a ready seabed trap first!
    const now = Date.now();
    for (const tr of state.traps) {
      if (now < tr.readyAt) continue;
      const tx = tr.xNorm * oceanW;
      const ty = oceanH - 18;
      if (Math.hypot(x - tx, y - ty) < 28) {
        collectTrap(tr);
        for (let k = 0; k < 10; k++) {
          oceanParticles.push({
            x: tx, y: ty,
            vx: (Math.random() - 0.5) * 60,
            vy: -20 - Math.random() * 45,
            life: 0.75 + Math.random() * 0.4,
            color: getTrapById(tr.tierId).color,
            size: 3
          });
        }
        if (activePanel === 'upgrades' || activePanel === 'bucket' || activePanel === 'guide') renderDrawer();
        return;
      }
    }

    if (chumCooldown > 0) return;
    const waterTop = oceanH * 0.28;
    const dropY = Math.max(waterTop + 12, Math.min(oceanH - 20, y));

    let ch = getChumById(state.activeChum);
    if (ch.id !== 'basic') {
      const stock = state.chumStock[ch.id] || 0;
      if (stock > 0) {
        state.chumStock[ch.id] = stock - 1;
        if (state.chumStock[ch.id] <= 0) state.activeChum = 'basic';
        saveState();
      } else {
        state.activeChum = 'basic';
        ch = getChumById('basic');
      }
      if (activePanel === 'upgrades' && gearTab === 'chum') renderDrawer();
    }

    // Cooldown = chum duration + 6s breather so fish can drift naturally between drops
    chumCooldown = ch.duration + 6;
    lastChumUiSec = Math.ceil(chumCooldown);
    updateChumPill();

    chumSpots.push({
      x, y: dropY,
      chumId: ch.id,
      color: ch.color,
      radius: ch.radius,
      life: ch.duration,
      maxLife: ch.duration
    });
    AUDIO.playPlop();
    for (let i = 0; i < 10; i++) {
      oceanParticles.push({
        x, y: dropY,
        vx: (Math.random() - 0.5) * 52,
        vy: -12 - Math.random() * 32,
        life: 0.7 + Math.random() * 0.5,
        color: ch.color,
        size: 3
      });
    }
  });

  // Grab & hold fish OR drag decorations in aquarium!
  let draggingDecor = null;
  let grabbedTankFish = null;
  let inspectedTankFish = null; // Real fish object currently shown in HD preview card
  let lastGrabX = 0, lastGrabY = 0, grabVelX = 0, grabVelY = 0;

  const heldCardEl = document.getElementById('held-fish-card');
  const hdFishCanvas = document.getElementById('hd-fish-canvas');
  const heldMetaEl = document.getElementById('held-fish-meta');
  const photoModalEl = document.getElementById('photo-modal');
  const trophyPhotoCanvas = document.getElementById('trophy-photo-canvas');

  function showHeldFishCard(fishObj) {
    if (!heldCardEl || !fishObj) return;
    inspectedTankFish = fishObj;
    const sp = getSpeciesById(fishObj.speciesId);
    if (!sp) return;
    const rar = getTier(sp.rarity);
    const mut = getMutationById(fishObj.mutation);
    heldCardEl.style.borderColor = mut ? mut.color : (fishObj.shiny ? '#ffe57f' : rar.color);
    if (window.FISH_PHOTO) window.FISH_PHOTO.renderHdFish(hdFishCanvas, fishObj);
    heldMetaEl.innerHTML = `
      <div style="font-weight:700; color:${fishObj.shiny ? '#ffe57f' : rar.color};">
        ${fishObj.shiny ? '✨ ' : ''}${sp.name}${fishObj.trophy ? ' ★' : ''}
      </div>
      <div style="display:flex; gap:4px; flex-wrap:wrap; margin:2px 0;">
        ${tierBadgeHtml(sp.rarity)}
        ${mut ? mutBadgeHtml(mut.id) : ''}
      </div>
      <div style="color:var(--text-muted); font-family:var(--font-mono); font-size:10px;">
        ${fishObj.cm}cm · ⚖️ ${formatWeight(ensureFishWeight(fishObj))} · Lv.${fishObj.level || 1}
      </div>
    `;
    heldCardEl.classList.remove('hidden');
  }

  function hideHeldFishCard() {
    inspectedTankFish = null;
    if (heldCardEl) heldCardEl.classList.add('hidden');
  }

  function openTrophyPhoto(fishObj) {
    const target = fishObj || inspectedTankFish;
    if (!target || !window.FISH_PHOTO || !photoModalEl) return;
    ensureFishWeight(target);
    window.FISH_PHOTO.renderTrophyPhoto(trophyPhotoCanvas, target, state.captainName, formatWeight);
    photoModalEl.classList.remove('hidden');
    const wrap = photoModalEl.querySelector('.photo-flash-wrap');
    if (wrap) {
      wrap.classList.remove('flash');
      void wrap.offsetWidth;
      wrap.classList.add('flash');
    }
    AUDIO.playShutter();
  }

  document.getElementById('held-card-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    hideHeldFishCard();
  });
  document.getElementById('btn-snap-photo')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openTrophyPhoto(inspectedTankFish);
  });
  document.getElementById('btn-close-photo')?.addEventListener('click', () => {
    photoModalEl.classList.add('hidden');
  });
  document.getElementById('btn-download-photo')?.addEventListener('click', () => {
    if (!trophyPhotoCanvas || !inspectedTankFish) return;
    const sp = getSpeciesById(inspectedTankFish.speciesId);
    const a = document.createElement('a');
    a.download = `abyssal-trawler-${sp ? sp.id : 'catch'}.png`;
    a.href = trophyPhotoCanvas.toDataURL('image/png');
    a.click();
  });

  tankCanvas.addEventListener('pointerdown', (e) => {
    const rect = tankCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 1. Check if grabbing a swimming fish first!
    let bestFish = null, bestFishDist = 32;
    for (const a of tankFishActors) {
      const dist = Math.hypot(x - a.x, y - a.y);
      if (dist < bestFishDist) {
        bestFish = a;
        bestFishDist = dist;
      }
    }
    if (bestFish) {
      grabbedTankFish = bestFish;
      lastGrabX = x;
      lastGrabY = y;
      grabVelX = 0;
      grabVelY = 0;
      hideFishTooltip();
      const realFish = state.tank.find(f => f.uid === bestFish.uid) || bestFish;
      showHeldFishCard(realFish);
      AUDIO.playPlop();
      tankCanvas.setPointerCapture(e.pointerId);
      // Cute bubble burst on grab
      for (let i = 0; i < 6; i++) {
        tankParticles.push({
          x: bestFish.x + (Math.random() - 0.5) * 16,
          y: bestFish.y + (Math.random() - 0.5) * 12,
          vy: -24 - Math.random() * 18,
          life: 1.4 + Math.random() * 0.6,
          size: 3,
          color: 'rgba(180, 245, 255, 0.8)'
        });
      }
      return;
    }

    // 2. Otherwise check nearest placed decoration
    let best = null, bestDist = 34;
    for (const d of state.placedDecor) {
      const dx = d.xNorm * tankW;
      const dy = tankH - 36;
      const dist = Math.hypot(x - dx, y - dy);
      if (dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    if (best) {
      draggingDecor = best;
      tankCanvas.setPointerCapture(e.pointerId);
    } else {
      // Cozy tap bubble in aquarium
      AUDIO.playPlop();
      for (let i = 0; i < 5; i++) {
        tankParticles.push({
          x: x + (Math.random() - 0.5) * 14,
          y,
          vy: -22 - Math.random() * 18,
          life: 1.8 + Math.random(),
          size: 2 + Math.floor(Math.random() * 2),
          color: 'rgba(180, 240, 255, 0.75)'
        });
      }
    }
  });

  tankCanvas.addEventListener('pointermove', (e) => {
    const rect = tankCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (grabbedTankFish) {
      const clampedX = Math.max(20, Math.min(tankW - 20, x));
      const clampedY = Math.max(22, Math.min(tankH - 38, y));
      const dx = clampedX - lastGrabX;
      const dy = clampedY - lastGrabY;
      grabVelX = grabVelX * 0.6 + dx * 6;
      grabVelY = grabVelY * 0.6 + dy * 6;
      lastGrabX = clampedX;
      lastGrabY = clampedY;
      grabbedTankFish.x = clampedX;
      grabbedTankFish.y = clampedY;
      if (Math.abs(dx) > 1.5) grabbedTankFish.dir = dx >= 0 ? 1 : -1;
      return;
    }
    if (!draggingDecor) return;
    draggingDecor.xNorm = Math.max(0.06, Math.min(0.94, x / tankW));
  });

  function releaseTankGrab() {
    if (grabbedTankFish) {
      // Gentle glide momentum when released
      const sp = getSpeciesById(grabbedTankFish.speciesId);
      const maxSpd = 75 + (sp ? sp.speed * 25 : 20);
      grabbedTankFish.vx = Math.max(-maxSpd, Math.min(maxSpd, grabVelX || grabbedTankFish.dir * 24));
      grabbedTankFish.vy = Math.max(-45, Math.min(45, grabVelY));
      grabbedTankFish.turnTimer = 1.6 + Math.random() * 2.5;
      grabbedTankFish = null;
      AUDIO.playPlop();
    }
    if (draggingDecor) {
      draggingDecor = null;
      saveState();
    }
  }

  tankCanvas.addEventListener('pointerup', releaseTankGrab);
  tankCanvas.addEventListener('pointercancel', releaseTankGrab);

  // ---- Floating Hover Tooltip for Swimming Fish (Ocean & Aquarium) ----
  const fishTooltipEl = document.getElementById('fish-tooltip');
  let hoveredFishInfo = null; // { source: 'ocean'|'tank', ref, clientX, clientY }

  function hideFishTooltip() {
    hoveredFishInfo = null;
    if (fishTooltipEl) fishTooltipEl.classList.add('hidden');
  }

  function positionFishTooltip(clientX, clientY) {
    const pad = 14;
    const w = fishTooltipEl.offsetWidth || 220;
    const h = fishTooltipEl.offsetHeight || 110;
    let left = clientX + pad;
    let top = clientY - h - 10;
    if (left + w > window.innerWidth - 8) left = clientX - w - pad;
    if (top < 8) top = clientY + pad;
    fishTooltipEl.style.left = `${Math.max(8, Math.round(left))}px`;
    fishTooltipEl.style.top = `${Math.max(8, Math.round(top))}px`;
  }

  function showFishTooltip(source, fishObj, clientX, clientY) {
    const sp = getSpeciesById(fishObj.speciesId);
    if (!sp) return hideFishTooltip();
    const rar = getTier(sp.rarity);
    const fakeOrReal = source === 'tank'
      ? fishObj
      : { speciesId: sp.id, shiny: !!fishObj.shiny, trophy: false, mutation: fishObj.mutation || null, level: 1, value: sp.baseValue };
    const mut = getMutationById(fakeOrReal.mutation);
    const st = window.FISH_BATTLE && window.FISH_BATTLE.computeStats
      ? window.FISH_BATTLE.computeStats(fakeOrReal, source === 'tank' ? state : null)
      : null;
    const pwr = getFishStrength(fakeOrReal);

    fishTooltipEl.style.borderColor = mut ? mut.color : (fakeOrReal.shiny ? '#ffe57f' : rar.color);
    fishTooltipEl.innerHTML = `
      <div class="ft-head">
        <img src="${SPRITES.getFishDataUrl(sp.id, fakeOrReal.shiny)}" alt="" />
        <div>
          <div class="ft-name" style="color:${fakeOrReal.shiny ? '#ffe57f' : rar.color}">
            ${fakeOrReal.shiny ? '✨ ' : ''}${sp.name}${fakeOrReal.trophy ? ' ★' : ''}
          </div>
          <div class="ft-badges">
            ${tierBadgeHtml(sp.rarity)}
            ${mut ? mutBadgeHtml(mut.id) : ''}
            ${st ? `<span class="type-pill" style="color:${st.type.color}">${st.type.label}</span>` : ''}
            ${source === 'tank' ? `<span class="badge">Lv.${fakeOrReal.level || 1}</span>` : `<span class="badge">Wild</span>`}
          </div>
        </div>
      </div>
      <div class="ft-stats">
        <span>⚔️ PWR: ${pwr}</span>
        <span>❤️ HP: ${st ? st.maxHp : '--'}</span>
        <span>💥 ATK: ${st ? st.atk : '--'}</span>
        <span>🛡️ DEF: ${st ? st.def : '--'}</span>
        ${source === 'tank'
          ? `<span>⚖️ ${formatWeight(ensureFishWeight(fakeOrReal))}</span><span>🐚 +${Math.round(sp.tankIncome * (mut ? mut.tankMult : 1) * 10) / 10}/m</span><span>📏 ${fakeOrReal.cm}cm</span><span></span>`
          : `<span>🐚 ~${sp.baseValue}</span><span>🌊 ${sp.minCm}–${sp.maxCm}cm</span>`}
      </div>
      ${mut ? `<div class="ft-desc" style="color:${mut.color}">🧬 ${mut.name}: ${mut.desc}</div>` : ''}
      <div class="ft-desc">${sp.desc}</div>
    `;
    fishTooltipEl.classList.remove('hidden');
    positionFishTooltip(clientX, clientY);
  }

  oceanCanvas.addEventListener('pointermove', (e) => {
    const rect = oceanCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let best = null, bestDist = 28;
    for (const f of oceanFish) {
      const d = Math.hypot(x - f.x, y - f.y);
      if (d < bestDist) { best = f; bestDist = d; }
    }
    if (best) {
      hoveredFishInfo = { source: 'ocean', ref: best, clientX: e.clientX, clientY: e.clientY };
      showFishTooltip('ocean', best, e.clientX, e.clientY);
    } else if (hoveredFishInfo && hoveredFishInfo.source === 'ocean') {
      hideFishTooltip();
    }
  });
  oceanCanvas.addEventListener('pointerleave', () => {
    if (hoveredFishInfo && hoveredFishInfo.source === 'ocean') hideFishTooltip();
  });

  tankCanvas.addEventListener('pointermove', (e) => {
    if (draggingDecor || grabbedTankFish) { hideFishTooltip(); return; }
    const rect = tankCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let bestActor = null, bestDist = 30;
    for (const a of tankFishActors) {
      const d = Math.hypot(x - a.x, y - a.y);
      if (d < bestDist) { bestActor = a; bestDist = d; }
    }
    if (bestActor) {
      const realFish = state.tank.find(f => f.uid === bestActor.uid) || bestActor;
      hoveredFishInfo = { source: 'tank', ref: realFish, clientX: e.clientX, clientY: e.clientY };
      showFishTooltip('tank', realFish, e.clientX, e.clientY);
    } else if (hoveredFishInfo && hoveredFishInfo.source === 'tank') {
      hideFishTooltip();
    }
  });
  tankCanvas.addEventListener('pointerleave', () => {
    if (hoveredFishInfo && hoveredFishInfo.source === 'tank') hideFishTooltip();
  });

  // Compute what Chum tier & quantity a fish produces when chummed!
  function getChumYieldForFish(fish) {
    const sp = getSpeciesById(fish.speciesId);
    const rar = getTier(sp ? sp.rarity : 'common');
    // Higher rarity + shiny/mutation upgrades the resulting chum tier!
    const tierUp = (fish.shiny || fish.mutation) ? 1 : 0;
    const mapByRank = ['uncommon', 'uncommon', 'uncommon', 'rare', 'epic', 'legendary', 'divine'];
    const baseChumId = mapByRank[Math.min(6, rar.rank)] || 'uncommon';
    const order = ['uncommon', 'rare', 'epic', 'legendary', 'divine'];
    const baseIdx = order.indexOf(baseChumId);
    // Common -> uncommon (or rare if shiny/mutated), Uncommon -> uncommon/rare, Rare -> rare/epic, etc.
    const finalIdx = Math.min(order.length - 1, baseIdx + (rar.rank >= 1 ? tierUp : 0));
    const chumId = order[finalIdx];

    let qty = rar.rank >= 6 ? 4 : rar.rank >= 5 ? 3 : rar.rank >= 2 ? 2 : 1;
    if (fish.trophy) qty += 1;
    if (fish.shiny && fish.mutation) qty += 1;
    return { chum: getChumById(chumId), qty };
  }

  function showInfoToast(html, borderColor = '#63d2ff') {
    const layer = document.getElementById('catch-toast-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'catch-toast';
    el.style.borderColor = borderColor;
    el.innerHTML = html;
    layer.appendChild(el);
    while (layer.children.length > 3) layer.removeChild(layer.firstChild);
    setTimeout(() => el.remove(), 3000);
  }

  // Catch toast helper
  function showCatchToast(fish) {
    const sp = getSpeciesById(fish.speciesId);
    const rar = getTier(sp.rarity);
    const mut = getMutationById(fish.mutation);
    const layer = document.getElementById('catch-toast-layer');
    const el = document.createElement('div');
    el.className = 'catch-toast' + (rar.id === 'divine' ? ' tier-divine' : rar.id === 'legendary' ? ' tier-legendary' : '');
    el.style.borderColor = mut ? mut.color : (fish.shiny ? '#ffe57f' : rar.color);
    el.innerHTML = `
      <img src="${SPRITES.getFishDataUrl(sp.id, fish.shiny)}" alt="" />
      <div>
        ${tierBadgeHtml(sp.rarity)}
        ${mut ? mutBadgeHtml(mut.id) : ''}
        <strong style="color:${fish.shiny ? '#ffe57f' : rar.color}; margin-left:4px;">
          ${fish.shiny ? '✨ ' : ''}${sp.name}${fish.trophy ? ' ★' : ''}
        </strong>
        <span style="color:#8aa7be; font-size:11px"> · ${fish.cm}cm · ⚖️ ${formatWeight(ensureFishWeight(fish))} · 🐚${getSellValue(fish)}</span>
      </div>
    `;
    layer.appendChild(el);
    while (layer.children.length > 3) layer.removeChild(layer.firstChild);
    setTimeout(() => el.remove(), 3200);
  }

  // ---- Main Simulation Step ----
  function update(dt) {
    simTime += dt;

    // 1. Passive Tank Coin Income
    const incomePerSec = getTankIncomePerMin() / 60;
    if (incomePerSec > 0) {
      coinAccumulator += incomePerSec * dt;
      if (coinAccumulator >= 1) {
        const gain = Math.floor(coinAccumulator);
        coinAccumulator -= gain;
        state.coins += gain;
        updateHudNumbers();
      }
    }

    // 2. Boat Trolling Movement
    const waterTop = Math.floor(oceanH * 0.28);
    const speed = getBoatSpeed();
    boat.x += boat.dir * speed * dt;
    if (boat.x > oceanW - 58) { boat.x = oceanW - 58; boat.dir = -1; }
    if (boat.x < 58) { boat.x = 58; boat.dir = 1; }
    boat.bobPhase += dt * 3.1;

    // Chimney smoke puff
    if (Math.random() < dt * 3.2) {
      oceanParticles.push({
        x: boat.x - boat.dir * 8,
        y: waterTop - 22,
        vx: -boat.dir * (6 + Math.random() * 8),
        vy: -14 - Math.random() * 10,
        life: 1.4,
        color: 'rgba(210, 225, 240, 0.45)',
        size: 4
      });
    }

    // Net trails behind boat down into the water
    const targetNetX = boat.x - boat.dir * 42;
    const netDepth = Math.min(oceanH - 36, waterTop + 58 + state.upgrades.net * 9);
    const targetNetY = netDepth + Math.sin(simTime * 2.2) * 10;
    boat.netX += (targetNetX - boat.netX) * Math.min(1, dt * 3.5);
    boat.netY += (targetNetY - boat.netY) * Math.min(1, dt * 3.5);
    if (boat.haulCooldown > 0) boat.haulCooldown -= dt;

    // 2.5 Random Blood Tide Frenzy Event Timer & Continuous Net Haul
    if (bloodEvent.active) {
      bloodEvent.remaining -= dt;
      bloodEvent.blend = Math.min(1, bloodEvent.blend + dt * 1.4);
      if (eventBannerEl) {
        eventBannerEl.classList.remove('hidden');
        eventBannerEl.textContent = `🔴 BLOOD TIDE FRENZY · ${Math.max(1, Math.ceil(bloodEvent.remaining))}s`;
      }
      // Continually haul fish directly into the net during the Crimson Sky event!
      bloodEvent.frenzyCatchTimer -= dt;
      if (bloodEvent.frenzyCatchTimer <= 0) {
        bloodEvent.frenzyCatchTimer = 0.55;
        const sp = rollSpeciesForZone(state.zoneIndex);
        const caught = createFishInstance(sp.id);
        recordDiscovery(caught);
        state.totalCaught++;
        const bCap = getBucketCapacity();
        if (state.bucket.length < bCap) state.bucket.unshift(caught);
        else state.coins += getSellValue(caught);
        AUDIO.playCatch(sp.rarity, caught.shiny);
        showCatchToast(caught);
        for (let k = 0; k < 8; k++) {
          oceanParticles.push({
            x: boat.netX,
            y: boat.netY,
            vx: (Math.random() - 0.5) * 80,
            vy: (Math.random() - 0.5) * 80,
            life: 0.65 + Math.random() * 0.35,
            color: k % 2 === 0 ? '#ff4d6d' : '#ffe57f',
            size: 3
          });
        }
        updateHudNumbers();
        if (activePanel === 'bucket' || activePanel === 'guide') renderDrawer();
      }
      if (bloodEvent.remaining <= 0) {
        bloodEvent.active = false;
        bloodEvent.nextIn = 150 + Math.random() * 140; // Next random Blood Tide in 2.5–4.8 min
        if (eventBannerEl) eventBannerEl.classList.add('hidden');
      }
    } else {
      bloodEvent.blend = Math.max(0, bloodEvent.blend - dt * 0.9);
      bloodEvent.nextIn -= dt;
      if (bloodEvent.nextIn <= 0) {
        startBloodTideEvent(18 + Math.floor(Math.random() * 6));
      }
    }

    // 3. Chum cooldown & spots + Auto-Chum Skill
    if (chumCooldown > 0) {
      chumCooldown = Math.max(0, chumCooldown - dt);
      const sec = Math.ceil(chumCooldown);
      if (sec !== lastChumUiSec) {
        lastChumUiSec = sec;
        updateChumPill();
      }
    }
    if (hasSkill('auto_chum')) {
      autoChumTimer -= dt;
      if (autoChumTimer <= 0) {
        autoChumTimer = 18;
        const ch = getChumById(state.activeChum);
        const dropX = 60 + Math.random() * Math.max(80, oceanW - 120);
        const dropY = waterTop + 34 + Math.random() * Math.max(30, oceanH - waterTop - 60);
        chumSpots.push({ x: dropX, y: dropY, chumId: ch.id, color: ch.color, radius: ch.radius, life: ch.duration, maxLife: ch.duration });
      }
    }
    for (let i = chumSpots.length - 1; i >= 0; i--) {
      chumSpots[i].life -= dt;
      if (Math.random() < dt * 5.5) {
        oceanParticles.push({
          x: chumSpots[i].x + (Math.random() - 0.5) * 18,
          y: chumSpots[i].y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 8,
          vy: -16 - Math.random() * 12,
          life: 0.9,
          color: chumSpots[i].color || '#ffe57f',
          size: 2
        });
      }
      if (chumSpots[i].life <= 0) chumSpots.splice(i, 1);
    }

    // 4. Spawn & Move Ocean Fish
    const targetFishCount = 7 + state.upgrades.lantern * 2 + (chumSpots.length ? 3 : 0) + (bloodEvent.active ? 6 : 0);
    if (oceanFish.length < targetFishCount && Math.random() < dt * (bloodEvent.active ? 4.5 : 1.4)) {
      spawnOceanFish();
    }

    const netR = getNetRadius() + (bloodEvent.active ? 16 : 0);
    for (let i = oceanFish.length - 1; i >= 0; i--) {
      const f = oceanFish[i];
      f.phase += dt * 4;

      // Attract toward nearest chum if any, with smooth velocity steering (no teleporting when chum fades!)
      if (f.curVx === undefined) f.curVx = f.vx;
      if (f.curVy === undefined) f.curVy = 0;

      let targetVx = f.dir * Math.abs(f.vx);
      let targetVy = Math.cos(f.phase * 0.6) * 6;

      if (chumSpots.length > 0) {
        const c = chumSpots[0];
        const pullR = c.radius || 240;
        const dx = c.x - f.x;
        const dy = c.y - f.y;
        const d = Math.hypot(dx, dy);
        if (d < pullR) {
          if (d > 16) {
            targetVx = (dx / d) * 34;
            targetVy = (dy / d) * 26;
            if (Math.abs(dx) > 4) f.dir = dx >= 0 ? 1 : -1;
          } else {
            // Gently mill around the chum sparkle
            targetVx = Math.cos(f.phase * 0.9) * 14;
            targetVy = Math.sin(f.phase * 0.9) * 10;
            if (Math.abs(targetVx) > 2) f.dir = targetVx >= 0 ? 1 : -1;
          }
          // Keep baseY synced so fish drifts naturally from here once chum fades
          f.baseY = f.y;
          f.vx = f.dir * Math.abs(f.vx);
        }
      } else {
        // Gentle vertical drift around current baseY
        const desiredY = f.baseY + Math.sin(f.phase * 0.6) * 8;
        targetVy = (desiredY - f.y) * 1.8;
      }

      const blend = Math.min(1, dt * 3.5);
      f.curVx += (targetVx - f.curVx) * blend;
      f.curVy += (targetVy - f.curVy) * blend;
      f.x += f.curVx * dt;
      f.y = Math.max(waterTop + 16, Math.min(oceanH - 16, f.y + f.curVy * dt));
      if (Math.abs(f.curVx) > 4) f.dir = f.curVx >= 0 ? 1 : -1;

      // Check net catch!
      const distToNet = Math.hypot(f.x - boat.netX, f.y - boat.netY);
      if (distToNet < netR && boat.haulCooldown <= 0) {
        const caught = createFishInstance(f.speciesId, { shiny: f.shiny, mutation: f.mutation || null });
        recordDiscovery(caught);
        state.totalCaught++;

        // Auto-put in bucket (up to Ice Hold capacity, overflow auto-sells!)
        const bCap = getBucketCapacity();
        if (state.bucket.length < bCap) {
          state.bucket.unshift(caught);
        } else {
          state.coins += getSellValue(caught);
        }

        // Double Haul skill: 20% chance to net a bonus fish!
        if (hasSkill('double_haul') && Math.random() < 0.20) {
          const bonusSp = rollSpeciesForZone(state.zoneIndex);
          const bonusFish = createFishInstance(bonusSp.id);
          recordDiscovery(bonusFish);
          state.totalCaught++;
          if (state.bucket.length < bCap) {
            state.bucket.unshift(bonusFish);
          } else {
            state.coins += getSellValue(bonusFish);
          }
        }

        const sp = getSpeciesById(caught.speciesId);
        AUDIO.playCatch(sp.rarity, caught.shiny);
        showCatchToast(caught);

        // Sparkle burst at net
        for (let k = 0; k < 10; k++) {
          oceanParticles.push({
            x: boat.netX,
            y: boat.netY,
            vx: (Math.random() - 0.5) * 70,
            vy: (Math.random() - 0.5) * 70,
            life: 0.7 + Math.random() * 0.4,
            color: caught.shiny ? '#ffe57f' : sp.glow,
            size: 3
          });
        }

        oceanFish.splice(i, 1);
        boat.haulCooldown = bloodEvent.active ? 0.15 : Math.max(0.7, 2.2 - state.upgrades.engine * 0.16);
        updateHudNumbers();
        if (activePanel === 'bucket' || activePanel === 'guide') renderDrawer();
        continue;
      }

      // Remove offscreen fish
      if (f.x < -70 || f.x > oceanW + 70) {
        oceanFish.splice(i, 1);
      }
    }

    // 5. Ocean Particles
    for (let i = oceanParticles.length - 1; i >= 0; i--) {
      const p = oceanParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) oceanParticles.splice(i, 1);
    }

    // 6. Aquarium Fish AI
    for (const a of tankFishActors) {
      if (a === grabbedTankFish) {
        // Excited wiggle & cute rising bubbles while held!
        a.phase += dt * 16;
        if (Math.random() < dt * 8) {
          tankParticles.push({
            x: a.x + (Math.random() - 0.5) * 16,
            y: a.y + (Math.random() - 0.5) * 10,
            vy: -26 - Math.random() * 16,
            life: 1.2 + Math.random() * 0.5,
            size: 2,
            color: 'rgba(255, 240, 180, 0.75)'
          });
        }
        continue;
      }
      a.phase += dt * 4.2;
      a.turnTimer -= dt;
      if (a.turnTimer <= 0) {
        a.turnTimer = 2.5 + Math.random() * 4.5;
        if (Math.random() < 0.45) a.dir *= -1;
        const sp = getSpeciesById(a.speciesId);
        a.vx = a.dir * (12 + (sp ? sp.speed : 0.7) * 20) * (0.8 + Math.random() * 0.4);
        a.vy = (Math.random() - 0.5) * 12;
      }
      a.x += a.vx * dt;
      a.y += a.vy * dt + Math.sin(a.phase * 0.5) * 4 * dt;

      if (a.x < 26) { a.x = 26; a.dir = 1; a.vx = Math.abs(a.vx); }
      if (a.x > tankW - 26) { a.x = tankW - 26; a.dir = -1; a.vx = -Math.abs(a.vx); }
      if (a.y < 32) { a.y = 32; a.vy = Math.abs(a.vy); }
      if (a.y > tankH - 56) { a.y = tankH - 56; a.vy = -Math.abs(a.vy); }
    }

    // 7. Aquarium Bubbles (including Bubble Vent decor!)
    if (Math.random() < dt * 2.5) {
      tankParticles.push({
        x: 20 + Math.random() * (tankW - 40),
        y: tankH - 28,
        vy: -16 - Math.random() * 14,
        life: 3.5,
        size: 2,
        color: 'rgba(180, 235, 255, 0.45)'
      });
    }
    for (const d of state.placedDecor) {
      if (d.id === 'vent' && Math.random() < dt * 5.5) {
        tankParticles.push({
          x: d.xNorm * tankW + (Math.random() - 0.5) * 8,
          y: tankH - 42,
          vy: -26 - Math.random() * 18,
          life: 2.8,
          size: 3,
          color: 'rgba(150, 245, 255, 0.72)'
        });
      }
      if (d.id === 'portal' && Math.random() < dt * 4.5) {
        tankParticles.push({
          x: d.xNorm * tankW + (Math.random() - 0.5) * 14,
          y: tankH - 40,
          vy: -20 - Math.random() * 16,
          life: 2.6,
          size: 3,
          color: Math.random() < 0.5 ? 'rgba(255, 112, 224, 0.75)' : 'rgba(128, 255, 232, 0.75)'
        });
      }
    }
    for (let i = tankParticles.length - 1; i >= 0; i--) {
      const p = tankParticles[i];
      p.y += p.vy * dt;
      p.x += Math.sin(simTime * 3 + i) * 6 * dt;
      p.life -= dt;
      if (p.life <= 0 || p.y < 10) tankParticles.splice(i, 1);
    }
  }

  // ---- Drawing Helpers ----
  function drawSpriteFlipped(ctx, img, x, y, flipX) {
    if (!img) return;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, Math.round(-img.width / 2), Math.round(-img.height / 2));
    ctx.restore();
  }

  function drawOcean() {
    const zone = ZONES[state.zoneIndex] || ZONES[0];
    const waterTop = Math.floor(oceanH * 0.28);

    // Sky (smoothly shifts crimson during Blood Tide Frenzy!)
    const skyGrad = oceanCtx.createLinearGradient(0, 0, 0, waterTop);
    skyGrad.addColorStop(0, zone.skyTop);
    skyGrad.addColorStop(1, '#1c3352');
    oceanCtx.fillStyle = skyGrad;
    oceanCtx.fillRect(0, 0, oceanW, waterTop);

    if (bloodEvent.blend > 0.01) {
      oceanCtx.save();
      oceanCtx.globalAlpha = bloodEvent.blend * 0.88;
      const redSky = oceanCtx.createLinearGradient(0, 0, 0, waterTop);
      redSky.addColorStop(0, '#3d0814');
      redSky.addColorStop(0.55, '#8a1428');
      redSky.addColorStop(1, '#d6334c');
      oceanCtx.fillStyle = redSky;
      oceanCtx.fillRect(0, 0, oceanW, waterTop);
      // Glowing Blood Moon on the horizon
      const moonX = oceanW * 0.82;
      const moonY = Math.max(18, waterTop * 0.48);
      oceanCtx.fillStyle = '#ff4d6d';
      oceanCtx.beginPath();
      oceanCtx.arc(moonX, moonY, 16, 0, Math.PI * 2);
      oceanCtx.fill();
      oceanCtx.fillStyle = '#ff9eb0';
      oceanCtx.beginPath();
      oceanCtx.arc(moonX - 3, moonY - 3, 10, 0, Math.PI * 2);
      oceanCtx.fill();
      oceanCtx.restore();
    }

    // Tiny pixel stars
    oceanCtx.fillStyle = 'rgba(230, 245, 255, 0.55)';
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 97) % Math.max(1, oceanW));
      const sy = ((i * 37) % Math.max(8, waterTop - 10)) + 4;
      const twinkle = Math.sin(simTime * 2 + i) > 0.2 ? 2 : 1;
      oceanCtx.fillRect(sx, sy, twinkle, twinkle);
    }

    // Water gradient
    const wGrad = oceanCtx.createLinearGradient(0, waterTop, 0, oceanH);
    wGrad.addColorStop(0, zone.waterTop);
    wGrad.addColorStop(1, zone.waterBot);
    oceanCtx.fillStyle = wGrad;
    oceanCtx.fillRect(0, waterTop, oceanW, oceanH - waterTop);

    if (bloodEvent.blend > 0.01) {
      oceanCtx.save();
      oceanCtx.globalAlpha = bloodEvent.blend * 0.28;
      const redWater = oceanCtx.createLinearGradient(0, waterTop, 0, oceanH);
      redWater.addColorStop(0, '#c91836');
      redWater.addColorStop(1, '#2b0510');
      oceanCtx.fillStyle = redWater;
      oceanCtx.fillRect(0, waterTop, oceanW, oceanH - waterTop);
      oceanCtx.restore();
    }

    // Subtle bioluminescent snow / plankton motes
    oceanCtx.fillStyle = zone.accent;
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 83 + simTime * 6) % oceanW);
      const my = waterTop + 16 + ((i * 53 + Math.sin(simTime + i) * 8) % Math.max(20, oceanH - waterTop - 20));
      oceanCtx.globalAlpha = 0.22;
      oceanCtx.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }
    oceanCtx.globalAlpha = 1;

    // Chum glow rings (color-coded by chum tier + live remaining-time arc!)
    for (const c of chumSpots) {
      const pulse = 10 + Math.sin(simTime * 6) * 4;
      const pct = Math.max(0, c.life / Math.max(0.1, c.maxLife));
      oceanCtx.save();
      oceanCtx.strokeStyle = c.color || '#ffe57f';
      oceanCtx.globalAlpha = 0.8;
      oceanCtx.lineWidth = 2;
      oceanCtx.beginPath();
      oceanCtx.arc(c.x, c.y, pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      oceanCtx.stroke();
      oceanCtx.globalAlpha = 0.22;
      oceanCtx.beginPath();
      oceanCtx.arc(c.x, c.y, pulse + 8, 0, Math.PI * 2);
      oceanCtx.stroke();
      oceanCtx.restore();
    }

    // Trawl rope & pixel net
    const boatY = waterTop - 10 + Math.sin(boat.bobPhase) * 2.5;
    const sternX = boat.x - boat.dir * 22;
    oceanCtx.strokeStyle = 'rgba(210, 232, 245, 0.55)';
    oceanCtx.lineWidth = 1.5;
    oceanCtx.beginPath();
    oceanCtx.moveTo(sternX, boatY + 4);
    oceanCtx.quadraticCurveTo((sternX + boat.netX) / 2, boat.netY - 12, boat.netX, boat.netY);
    oceanCtx.stroke();

    // Draw Pixel Net (glows crimson-gold during Blood Tide Frenzy!)
    const netR = getNetRadius() + (bloodEvent.active ? 16 : 0);
    oceanCtx.save();
    oceanCtx.translate(Math.round(boat.netX), Math.round(boat.netY));
    oceanCtx.fillStyle = bloodEvent.active ? 'rgba(255, 77, 109, 0.26)' : 'rgba(99, 210, 255, 0.12)';
    oceanCtx.strokeStyle = bloodEvent.active ? 'rgba(255, 160, 180, 0.9)' : 'rgba(170, 230, 255, 0.65)';
    oceanCtx.lineWidth = 1.5;
    oceanCtx.beginPath();
    oceanCtx.arc(0, 0, netR * 0.65, 0, Math.PI * 2);
    oceanCtx.fill();
    oceanCtx.stroke();
    // Crosshatch pixel mesh
    oceanCtx.strokeStyle = 'rgba(170, 230, 255, 0.35)';
    for (let g = -netR * 0.45; g <= netR * 0.45; g += 6) {
      oceanCtx.beginPath();
      oceanCtx.moveTo(g, -netR * 0.45);
      oceanCtx.lineTo(g, netR * 0.45);
      oceanCtx.moveTo(-netR * 0.45, g);
      oceanCtx.lineTo(netR * 0.45, g);
      oceanCtx.stroke();
    }
    oceanCtx.restore();

    // Ocean Fish
    const animFrame = Math.floor(simTime * 3.5) % 2;
    for (const f of oceanFish) {
      const sp = getSpeciesById(f.speciesId);
      const rar = getTier(sp.rarity);
      const mut = getMutationById(f.mutation);
      const scale = f.mutation === 'colossal' ? 3 : 2;
      const img = SPRITES.getFishCanvas(f.speciesId, animFrame, scale, f.shiny);
      // Soft tier/mutation biolume aura
      oceanCtx.save();
      const auraR = mut ? 19 : rar.rank >= 6 ? 22 : rar.rank >= 5 ? 19 : rar.rank >= 4 ? 16 : 13;
      oceanCtx.globalAlpha = f.shiny ? 0.38 : mut ? 0.32 : rar.rank >= 5 ? 0.34 : rar.rank === 0 ? 0.08 : 0.18;
      oceanCtx.fillStyle = mut ? mut.color : (f.shiny ? '#ffe57f' : (rar.rank >= 4 ? rar.color : sp.glow));
      oceanCtx.beginPath();
      oceanCtx.arc(f.x, f.y, auraR, 0, Math.PI * 2);
      oceanCtx.fill();
      if (mut) {
        oceanCtx.globalAlpha = 0.65;
        oceanCtx.strokeStyle = mut.color;
        oceanCtx.lineWidth = 1.5;
        oceanCtx.beginPath();
        oceanCtx.arc(f.x, f.y, 15 + Math.sin(simTime * 5 + f.phase) * 2.5, 0, Math.PI * 2);
        oceanCtx.stroke();
      }
      oceanCtx.restore();

      drawSpriteFlipped(oceanCtx, img, f.x, f.y, f.dir < 0);
    }

    // Equipped Trawler Boat
    const eqBoat = getEquippedBoat();
    const boatImg = SPRITES.getBoatCanvas(eqBoat.id, 3);
    // Warm / themed lantern glow
    const lanternX = boat.x + boat.dir * 16;
    const lGrad = oceanCtx.createRadialGradient(lanternX, boatY - 8, 2, lanternX, boatY - 8, 26 + state.upgrades.lantern * 4);
    lGrad.addColorStop(0, eqBoat.glow || '#ffe57f');
    lGrad.addColorStop(1, 'rgba(255, 229, 127, 0)');
    oceanCtx.save();
    oceanCtx.globalAlpha = 0.55;
    oceanCtx.fillStyle = lGrad;
    oceanCtx.beginPath();
    oceanCtx.arc(lanternX, boatY - 8, 26 + state.upgrades.lantern * 4, 0, Math.PI * 2);
    oceanCtx.fill();
    oceanCtx.restore();

    drawSpriteFlipped(oceanCtx, boatImg, boat.x, boatY, boat.dir < 0);

    // Animated Pixel Wave Crest over boat hull bottom
    oceanCtx.fillStyle = 'rgba(130, 212, 255, 0.38)';
    for (let wx = 0; wx < oceanW; wx += 8) {
      const wy = waterTop + Math.round(Math.sin(wx * 0.05 + simTime * 3.2) * 2);
      oceanCtx.fillRect(wx, wy, 8, 3);
    }

    // Seabed strip + Deployed Bottom-Dweller Traps!
    const bedY = oceanH - 12;
    oceanCtx.fillStyle = 'rgba(20, 32, 46, 0.78)';
    oceanCtx.fillRect(0, bedY, oceanW, 12);
    const nowMs = Date.now();
    for (const tr of state.traps) {
      const tier = getTrapById(tr.tierId);
      const tx = Math.round(tr.xNorm * oceanW);
      const ty = bedY - 4;
      const ready = nowMs >= tr.readyAt;

      // Thin buoy line up toward surface
      oceanCtx.save();
      oceanCtx.strokeStyle = 'rgba(200, 225, 240, 0.25)';
      oceanCtx.lineWidth = 1;
      oceanCtx.beginPath();
      oceanCtx.moveTo(tx, ty - 6);
      oceanCtx.lineTo(tx, waterTop + 2);
      oceanCtx.stroke();
      // Little floating buoy on the waves
      oceanCtx.fillStyle = ready ? '#ffe57f' : tier.color;
      oceanCtx.fillRect(tx - 2, waterTop - 2, 4, 4);

      // Pixel cage on the ocean floor
      if (ready) {
        oceanCtx.globalAlpha = 0.35 + Math.sin(simTime * 6) * 0.15;
        oceanCtx.fillStyle = tier.color;
        oceanCtx.beginPath();
        oceanCtx.arc(tx, ty, 15, 0, Math.PI * 2);
        oceanCtx.fill();
        oceanCtx.globalAlpha = 1;
      }
      oceanCtx.fillStyle = '#2d3748';
      oceanCtx.fillRect(tx - 10, ty - 6, 20, 12);
      oceanCtx.strokeStyle = ready ? '#ffe57f' : tier.color;
      oceanCtx.lineWidth = 1.5;
      oceanCtx.strokeRect(tx - 10, ty - 6, 20, 12);
      // Cage bars
      oceanCtx.fillStyle = tier.color;
      oceanCtx.fillRect(tx - 4, ty - 6, 2, 12);
      oceanCtx.fillRect(tx + 2, ty - 6, 2, 12);

      if (ready) {
        const bob = Math.round(Math.sin(simTime * 7) * 2.5);
        oceanCtx.fillStyle = '#ffe57f';
        oceanCtx.font = 'bold 11px monospace';
        oceanCtx.textAlign = 'center';
        oceanCtx.fillText('!', tx, ty - 11 + bob);
      } else {
        // Live mini countdown progress bar right above each seabed trap
        const remMs = Math.max(0, tr.readyAt - nowMs);
        const totalMs = tier.intervalSec * 1000;
        const pct = Math.max(0, Math.min(1, 1 - remMs / totalMs));
        oceanCtx.fillStyle = 'rgba(5, 12, 24, 0.75)';
        oceanCtx.fillRect(tx - 12, ty - 13, 24, 4);
        oceanCtx.fillStyle = tier.color;
        oceanCtx.fillRect(tx - 12, ty - 13, Math.round(24 * pct), 4);
      }
      oceanCtx.restore();
    }

    // Particles
    for (const p of oceanParticles) {
      oceanCtx.fillStyle = p.color;
      oceanCtx.globalAlpha = Math.max(0, Math.min(1, p.life));
      oceanCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    oceanCtx.globalAlpha = 1;
  }

  function drawTank() {
    const theme = TANK_THEMES.find(t => t.id === state.activeTheme) || TANK_THEMES[0];

    // Tank Water Gradient
    const grad = tankCtx.createLinearGradient(0, 0, 0, tankH);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBot);
    tankCtx.fillStyle = grad;
    tankCtx.fillRect(0, 0, tankW, tankH);

    // Cozy light rays from top of tank
    tankCtx.save();
    tankCtx.fillStyle = 'rgba(150, 230, 255, 0.04)';
    for (let i = 0; i < 3; i++) {
      const rx = tankW * (0.2 + i * 0.3) + Math.sin(simTime * 0.5 + i) * 14;
      tankCtx.beginPath();
      tankCtx.moveTo(rx - 18, 0);
      tankCtx.lineTo(rx + 18, 0);
      tankCtx.lineTo(rx + 48, tankH - 28);
      tankCtx.lineTo(rx - 48, tankH - 28);
      tankCtx.closePath();
      tankCtx.fill();
    }
    tankCtx.restore();

    // Pixel Substrate / Sandbed
    const sandY = tankH - 26;
    tankCtx.fillStyle = theme.sandTop;
    tankCtx.fillRect(0, sandY, tankW, 6);
    tankCtx.fillStyle = theme.sandBot;
    tankCtx.fillRect(0, sandY + 6, tankW, 20);
    // Little pixel pebbles
    tankCtx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let px = 8; px < tankW; px += 22) {
      tankCtx.fillRect(px, sandY + 8 + (px % 7), 4, 2);
    }

    // Placed Decorations
    for (const d of state.placedDecor) {
      const img = SPRITES.getDecorCanvas(d.id, 3);
      if (!img) continue;
      const dx = Math.round(d.xNorm * tankW);
      const dy = sandY + 4 - Math.round(img.height / 2);
      // Slight gentle sway for kelp/anemone
      const sway = (d.id === 'kelp' || d.id === 'anemone') ? Math.sin(simTime * 2 + dx) * 1.5 : 0;
      tankCtx.drawImage(img, dx - Math.round(img.width / 2) + Math.round(sway), dy);
    }

    // Aquarium Fish
    for (const a of tankFishActors) {
      const isHeld = a === grabbedTankFish;
      const animFrame = Math.floor(simTime * (isHeld ? 12 : 3.2)) % 2;
      const sp = getSpeciesById(a.speciesId);
      const rar = sp ? getTier(sp.rarity) : RARITIES.common;
      const mut = getMutationById(a.mutation);
      const scale = a.mutation === 'colossal' ? 3 : a.mutation === 'miniature' ? 2 : (a.trophy || rar.rank >= 5 ? 3 : 2);
      const img = SPRITES.getFishCanvas(a.speciesId, animFrame, scale, a.shiny);

      tankCtx.save();
      tankCtx.globalAlpha = isHeld ? 0.45 : a.shiny ? 0.35 : mut ? 0.30 : rar.rank >= 5 ? 0.32 : rar.rank === 0 ? 0.08 : 0.18;
      tankCtx.fillStyle = isHeld ? '#ffe57f' : (mut ? mut.color : (a.shiny ? '#ffe57f' : (rar.rank >= 4 ? rar.color : (sp ? sp.glow : '#63d2ff'))));
      tankCtx.beginPath();
      tankCtx.arc(a.x, a.y, (scale === 3 ? 22 : 15) + (isHeld ? 5 : 0), 0, Math.PI * 2);
      tankCtx.fill();
      if (mut || isHeld) {
        tankCtx.globalAlpha = 0.7;
        tankCtx.strokeStyle = isHeld ? '#ffe57f' : mut.color;
        tankCtx.lineWidth = 1.5;
        tankCtx.beginPath();
        tankCtx.arc(a.x, a.y, (scale === 3 ? 20 : 14) + Math.sin(simTime * 4.5 + a.phase) * 2.5, 0, Math.PI * 2);
        tankCtx.stroke();
      }
      tankCtx.restore();

      if (isHeld) {
        // Playful wiggle rotation while held!
        tankCtx.save();
        tankCtx.translate(Math.round(a.x), Math.round(a.y));
        tankCtx.rotate(Math.sin(simTime * 22) * 0.22);
        if (a.dir < 0) tankCtx.scale(-1, 1);
        tankCtx.drawImage(img, Math.round(-img.width / 2), Math.round(-img.height / 2));
        tankCtx.restore();

        // Cozy floating label under held fish
        if (sp) {
          tankCtx.save();
          tankCtx.font = 'bold 10px monospace';
          tankCtx.textAlign = 'center';
          tankCtx.fillStyle = 'rgba(5, 12, 24, 0.8)';
          const lbl = `${a.shiny ? '✨ ' : ''}${sp.name}`;
          const tw = tankCtx.measureText(lbl).width + 10;
          tankCtx.fillRect(Math.round(a.x - tw / 2), Math.round(a.y + 18), Math.round(tw), 15);
          tankCtx.fillStyle = '#ffe57f';
          tankCtx.fillText(lbl, Math.round(a.x), Math.round(a.y + 29));
          tankCtx.restore();
        }
      } else {
        drawSpriteFlipped(tankCtx, img, a.x, a.y, a.dir < 0);
      }
    }

    // Tank Bubbles
    for (const p of tankParticles) {
      tankCtx.fillStyle = p.color;
      tankCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Subtle Glass Rim
    tankCtx.strokeStyle = 'rgba(160, 225, 255, 0.14)';
    tankCtx.lineWidth = 2;
    tankCtx.strokeRect(1, 1, tankW - 2, tankH - 2);
  }

  // ---- HUD & Drawer UI ----
  let activePanel = null;
  let lastBottleCode = '';
  let guideTierFilter = 'all';
  let bucketTab = 'bucket';    // 'bucket' | 'tank'
  let shopTab = 'discs';       // 'discs' | 'chum'
  let shopDiscFilter = 'ALL';  // 'ALL' | 'TM' | 'HM' | 'TR'
  let gearTab = 'gear';        // 'gear' | 'skills'
  let swapPickerUid = null;    // uid of fish currently picking a swap partner
  let bucketSortBy = 'recent'; // 'recent' | 'name' | 'rarity' | 'strength' | 'shiny'
  let bucketSortAsc = false;

  function getFishStrength(fish) {
    if (window.FISH_BATTLE && window.FISH_BATTLE.computeStats) {
      const st = window.FISH_BATTLE.computeStats(fish, state);
      return Math.round(st.maxHp + st.atk * 3 + st.def * 2);
    }
    return fish.value || 0;
  }

  function getSortedBucket() {
    const arr = [...state.bucket];
    const dir = bucketSortAsc ? 1 : -1;
    if (bucketSortBy === 'recent') {
      return bucketSortAsc ? arr.reverse() : arr;
    }
    arr.sort((a, b) => {
      const spA = getSpeciesById(a.speciesId);
      const spB = getSpeciesById(b.speciesId);
      const rA = getTier(spA ? spA.rarity : 'common').rank;
      const rB = getTier(spB ? spB.rarity : 'common').rank;
      const pA = getFishStrength(a);
      const pB = getFishStrength(b);

      if (bucketSortBy === 'name') {
        const cmp = (spA ? spA.name : '').localeCompare(spB ? spB.name : '');
        return cmp !== 0 ? cmp * dir : (rB - rA);
      }
      if (bucketSortBy === 'rarity') {
        if (rA !== rB) return (rA - rB) * dir;
        return (pB - pA);
      }
      if (bucketSortBy === 'strength') {
        if (pA !== pB) return (pA - pB) * dir;
        return (rB - rA);
      }
      if (bucketSortBy === 'shiny') {
        const sA = a.shiny ? 1 : 0;
        const sB = b.shiny ? 1 : 0;
        if (sA !== sB) return (sA - sB) * dir;
        if (rA !== rB) return (rB - rA);
        return (pB - pA);
      }
      if (bucketSortBy === 'mutated') {
        const mA = a.mutation ? 1 : 0;
        const mB = b.mutation ? 1 : 0;
        if (mA !== mB) return (mA - mB) * dir;
        if (rA !== rB) return (rB - rA);
        return (pB - pA);
      }
      if (bucketSortBy === 'weight') {
        const wA = ensureFishWeight(a);
        const wB = ensureFishWeight(b);
        if (wA !== wB) return (wA - wB) * dir;
        return (rB - rA);
      }
      return 0;
    });
    return arr;
  }

  function updateHudNumbers() {
    document.getElementById('ui-coins').textContent = state.coins.toLocaleString();
    document.getElementById('ui-income').textContent = `+${getTankIncomePerMin()}/m`;
    document.getElementById('ui-bucket-count').textContent = state.bucket.length;
    document.getElementById('ui-tank-count').textContent = `${state.tank.length}/${getTankCapacity()}`;
  }

  function renderZones() {
    const container = document.getElementById('ui-zones');
    container.innerHTML = '';
    ZONES.forEach((z, idx) => {
      const btn = document.createElement('button');
      btn.className = 'zone-btn' + (state.zoneIndex === idx ? ' active' : '');
      const locked = idx > state.upgrades.winch;
      btn.disabled = locked;
      btn.textContent = locked ? `🔒 ${z.name.split(' ')[0]}` : z.name.split(' ')[0];
      btn.title = locked ? `Upgrade Depth Winch to unlock ${z.name}` : `${z.name} (${z.minDepth}–${z.maxDepth}m)`;
      btn.onclick = () => {
        state.zoneIndex = idx;
        oceanFish = []; // Fresh fish for new depth
        renderZones();
        saveState();
      };
      container.appendChild(btn);
    });
    const cur = ZONES[state.zoneIndex];
    document.getElementById('ui-zone-label').textContent = `${cur.name} · ${cur.minDepth}–${cur.maxDepth}m`;
  }

  function openPanel(panelId) {
    if (activePanel === panelId) {
      closeDrawer();
      return;
    }
    activePanel = panelId;
    document.querySelectorAll('.nav-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.panel === panelId);
    });
    document.getElementById('drawer').classList.remove('hidden');
    renderDrawer();
  }

  function closeDrawer() {
    activePanel = null;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('drawer').classList.add('hidden');
  }

  function renderDrawer() {
    if (!activePanel) return;
    const titleEl = document.getElementById('drawer-title');
    const actionsEl = document.getElementById('drawer-actions');
    const bodyEl = document.getElementById('drawer-body');
    actionsEl.innerHTML = '';
    bodyEl.innerHTML = '';

    if (activePanel === 'bucket') {
      titleEl.textContent = bucketTab === 'bucket'
        ? `🪣 Catch Bucket (${state.bucket.length})`
        : `🐠 Aquarium Tank (${state.tank.length}/${getTankCapacity()})`;

      if (bucketTab === 'bucket' && state.bucket.length > 0) {
        const sellAllBtn = document.createElement('button');
        const totalVal = state.bucket.reduce((a, f) => a + getSellValue(f), 0);
        sellAllBtn.className = 'primary-btn';
        sellAllBtn.textContent = `Sell All (+🐚${totalVal})`;
        sellAllBtn.onclick = () => {
          state.coins += totalVal;
          state.bucket = [];
          swapPickerUid = null;
          AUDIO.playCoin();
          updateHudNumbers();
          renderDrawer();
          saveState();
        };
        actionsEl.appendChild(sellAllBtn);
      }

      // Quick Sub-Tab Switcher: Bucket <-> Tank (no scrolling past 50 fish!)
      const subTabs = document.createElement('div');
      subTabs.className = 'btn-row';
      subTabs.style.marginBottom = '2px';
      const bTabBtn = document.createElement('button');
      bTabBtn.className = bucketTab === 'bucket' ? 'primary-btn' : 'btn';
      bTabBtn.style.flex = '1';
      bTabBtn.textContent = `🪣 Bucket (${state.bucket.length})`;
      bTabBtn.onclick = () => { bucketTab = 'bucket'; swapPickerUid = null; renderDrawer(); };

      const tTabBtn = document.createElement('button');
      tTabBtn.className = bucketTab === 'tank' ? 'primary-btn' : 'btn';
      tTabBtn.style.flex = '1';
      tTabBtn.textContent = `🐠 Tank (${state.tank.length}/${getTankCapacity()})`;
      tTabBtn.onclick = () => { bucketTab = 'tank'; swapPickerUid = null; renderDrawer(); };

      subTabs.appendChild(bTabBtn);
      subTabs.appendChild(tTabBtn);
      bodyEl.appendChild(subTabs);

      if (bucketTab === 'bucket') {
        if (state.bucket.length === 0) {
          bodyEl.innerHTML += `<div class="empty-state">Your bucket is empty!<br/>Your tiny trawler is automatically netting deep-sea fish — or click the water to drop glowing chum ✨.</div>`;
        } else {
          // Bucket Sort Bar (Recent / Name / Rarity / Strength / Shiny)
          const sortBar = document.createElement('div');
          sortBar.className = 'tier-filter-bar';
          const sortOpts = [
            { id: 'recent',   label: 'Recent' },
            { id: 'name',     label: 'Name' },
            { id: 'rarity',   label: 'Rarity' },
            { id: 'strength', label: '⚔️ Strength' },
            { id: 'weight',   label: '⚖️ Weight' },
            { id: 'shiny',    label: '✨ Shiny' },
            { id: 'mutated',  label: '🧬 Mutated' }
          ];
          for (const opt of sortOpts) {
            const b = document.createElement('button');
            const isAct = bucketSortBy === opt.id;
            b.className = 'tier-filter-btn' + (isAct ? ' active' : '');
            const arrow = isAct ? (bucketSortAsc ? ' ↑' : ' ↓') : '';
            b.textContent = opt.label + arrow;
            if (isAct) b.style.borderColor = 'var(--accent)';
            b.onclick = () => {
              if (bucketSortBy === opt.id) {
                bucketSortAsc = !bucketSortAsc;
              } else {
                bucketSortBy = opt.id;
                bucketSortAsc = (opt.id === 'name');
              }
              renderDrawer();
            };
            sortBar.appendChild(b);
          }
          bodyEl.appendChild(sortBar);

          const tankFull = state.tank.length >= getTankCapacity();
          const sorted = getSortedBucket();
          sorted.forEach((f) => {
            const sp = getSpeciesById(f.speciesId);
            const rar = getTier(sp.rarity);
            const pwr = getFishStrength(f);
            const isPickingSwap = swapPickerUid === f.uid;
            const card = document.createElement('div');
            card.className = 'card card-col';
            card.style.borderLeft = `3px solid ${rar.color}`;
            const sellVal = getSellValue(f);
            const chumYield = getChumYieldForFish(f);
            card.innerHTML = `
              <div style="display:flex; align-items:center; gap:10px;">
                <div class="card-sprite"><img src="${SPRITES.getFishDataUrl(sp.id, f.shiny)}" /></div>
                <div class="card-info">
                  <div class="card-title">
                    ${tierBadgeHtml(sp.rarity)}
                    ${f.mutation ? mutBadgeHtml(f.mutation) : ''}
                    <span style="color:${f.shiny ? '#ffe57f' : rar.color}">${f.shiny ? '✨ ' : ''}${sp.name}${f.trophy ? ' ★' : ''}</span>
                  </div>
                  <div class="card-sub">
                    ${f.cm}cm · ⚖️ ${formatWeight(ensureFishWeight(f))} · ⚔️ ${pwr} · 🐚 ${sellVal} · +${sp.tankIncome}/m
                    ${f.fromCaptain ? ` · <em>${escapeHtml(f.fromCaptain)}</em>` : ''}
                  </div>
                </div>
                <div class="btn-row">
                  ${tankFull
                    ? `<button class="${isPickingSwap ? 'primary-btn' : 'btn'} js-swap" title="Swap with a fish in your Tank">⇄ Swap</button>`
                    : `<button class="btn js-tank" title="Move into Aquarium">🐠 Tank</button>`}
                  <button class="btn js-chum" style="border-color:${chumYield.chum.color}; color:${chumYield.chum.color}" title="Grind into ${chumYield.qty}× ${chumYield.chum.name}">🥩 ×${chumYield.qty}</button>
                  <button class="btn js-sell">🐚 ${sellVal}</button>
                </div>
              </div>
            `;

            // Inline 1-click swap picker when tank is full
            if (isPickingSwap && state.tank.length > 0) {
              const swapBox = document.createElement('div');
              swapBox.className = 'btn-row';
              swapBox.style.paddingTop = '6px';
              swapBox.style.borderTop = '1px solid rgba(255,255,255,0.08)';
              const hint = document.createElement('div');
              hint.className = 'card-sub';
              hint.style.width = '100%';
              hint.textContent = 'Pick a Tank fish to swap into your Bucket:';
              swapBox.appendChild(hint);

              state.tank.forEach((tf, tIdx) => {
                const tsp = getSpeciesById(tf.speciesId);
                const trar = getTier(tsp.rarity);
                const sb = document.createElement('button');
                sb.className = 'btn';
                sb.style.borderColor = trar.color;
                sb.textContent = `⇄ ${tf.shiny ? '✨ ' : ''}${tsp.name} (Lv.${tf.level || 1})`;
                sb.onclick = () => {
                  const realIdx = state.bucket.findIndex(x => x.uid === f.uid);
                  if (realIdx < 0) return;
                  const removedFromTank = state.tank[tIdx];
                  state.tank[tIdx] = f;
                  state.bucket[realIdx] = removedFromTank;
                  swapPickerUid = null;
                  AUDIO.playPlop();
                  syncTankActors();
                  updateHudNumbers();
                  renderDrawer();
                  saveState();
                };
                swapBox.appendChild(sb);
              });
              card.appendChild(swapBox);
            }

            card.querySelector('.js-chum').onclick = () => {
              const realIdx = state.bucket.findIndex(x => x.uid === f.uid);
              if (realIdx < 0) return;
              const { chum, qty } = getChumYieldForFish(f);
              state.bucket.splice(realIdx, 1);
              if (swapPickerUid === f.uid) swapPickerUid = null;
              state.chumStock[chum.id] = (state.chumStock[chum.id] || 0) + qty;
              // Auto-equip if crafted chum is higher tier than currently equipped chum
              if (chum.rarityBoost > getChumById(state.activeChum).rarityBoost) {
                state.activeChum = chum.id;
              }
              AUDIO.playPlop();
              showInfoToast(
                `🥩 Crafted <strong style="color:${chum.color}">${qty}× ${chum.name}</strong> from ${sp.name}!`,
                chum.color
              );
              updateChumPill();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };

            card.querySelector('.js-sell').onclick = () => {
              const realIdx = state.bucket.findIndex(x => x.uid === f.uid);
              if (realIdx < 0) return;
              state.coins += getSellValue(f);
              state.bucket.splice(realIdx, 1);
              if (swapPickerUid === f.uid) swapPickerUid = null;
              AUDIO.playCoin();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };

            const tankBtn = card.querySelector('.js-tank');
            if (tankBtn) {
              tankBtn.onclick = () => {
                if (state.tank.length >= getTankCapacity()) return;
                const realIdx = state.bucket.findIndex(x => x.uid === f.uid);
                if (realIdx < 0) return;
                state.tank.push(f);
                state.bucket.splice(realIdx, 1);
                AUDIO.playPlop();
                syncTankActors();
                updateHudNumbers();
                renderDrawer();
                saveState();
              };
            }

            const swapBtn = card.querySelector('.js-swap');
            if (swapBtn) {
              swapBtn.onclick = () => {
                swapPickerUid = isPickingSwap ? null : f.uid;
                renderDrawer();
              };
            }

            bodyEl.appendChild(card);
          });
        }
      } else {
        // Tank Residents Tab (Move to Bucket OR Swap directly with any Bucket fish!)
        if (state.tank.length === 0) {
          bodyEl.innerHTML += `<div class="empty-state">Your Aquarium is empty!<br/>Switch to the <strong>🪣 Bucket</strong> tab to move fish into your tank.</div>`;
        } else {
          state.tank.forEach((f, tIdx) => {
            const sp = getSpeciesById(f.speciesId);
            const rar = getTier(sp.rarity);
            const pwr = getFishStrength(f);
            const isPickingSwap = swapPickerUid === f.uid;
            const card = document.createElement('div');
            card.className = 'card card-col';
            card.style.borderLeft = `3px solid ${rar.color}`;
            card.innerHTML = `
              <div style="display:flex; align-items:center; gap:10px;">
                <div class="card-sprite"><img src="${SPRITES.getFishDataUrl(sp.id, f.shiny)}" /></div>
                <div class="card-info">
                  <div class="card-title">
                    ${tierBadgeHtml(sp.rarity)}
                    ${f.mutation ? mutBadgeHtml(f.mutation) : ''}
                    <span style="color:${f.shiny ? '#ffe57f' : rar.color}">${f.shiny ? '✨ ' : ''}${sp.name}${f.trophy ? ' ★' : ''}</span>
                    <span class="badge">Lv.${f.level || 1}</span>
                  </div>
                  <div class="card-sub">${f.cm}cm · ⚖️ ${formatWeight(ensureFishWeight(f))} · ⚔️ ${pwr} · +${sp.tankIncome}/m in tank</div>
                </div>
                <div class="btn-row">
                  <button class="${isPickingSwap ? 'primary-btn' : 'btn'} js-tswap" ${state.bucket.length === 0 ? 'disabled' : ''}>⇄ Swap</button>
                  <button class="btn js-return">🪣 Bucket</button>
                </div>
              </div>
            `;

            if (isPickingSwap && state.bucket.length > 0) {
              const swapBox = document.createElement('div');
              swapBox.className = 'btn-row';
              swapBox.style.paddingTop = '6px';
              swapBox.style.borderTop = '1px solid rgba(255,255,255,0.08)';
              const hint = document.createElement('div');
              hint.className = 'card-sub';
              hint.style.width = '100%';
              hint.textContent = 'Pick a Bucket fish to swap into this Tank slot (top 12 by Rarity):';
              swapBox.appendChild(hint);

              const topBucket = [...state.bucket]
                .sort((a, b) => getTier(getSpeciesById(b.speciesId).rarity).rank - getTier(getSpeciesById(a.speciesId).rarity).rank || getFishStrength(b) - getFishStrength(a))
                .slice(0, 12);

              topBucket.forEach((bf) => {
                const bsp = getSpeciesById(bf.speciesId);
                const brar = getTier(bsp.rarity);
                const sb = document.createElement('button');
                sb.className = 'btn';
                sb.style.borderColor = brar.color;
                sb.textContent = `⇄ ${bf.shiny ? '✨ ' : ''}${bsp.name} (⚔️${getFishStrength(bf)})`;
                sb.onclick = () => {
                  const bIdx = state.bucket.findIndex(x => x.uid === bf.uid);
                  if (bIdx < 0) return;
                  state.bucket[bIdx] = f;
                  state.tank[tIdx] = bf;
                  swapPickerUid = null;
                  AUDIO.playPlop();
                  syncTankActors();
                  updateHudNumbers();
                  renderDrawer();
                  saveState();
                };
                swapBox.appendChild(sb);
              });
              card.appendChild(swapBox);
            }

            card.querySelector('.js-return').onclick = () => {
              state.bucket.unshift(f);
              state.tank.splice(tIdx, 1);
              swapPickerUid = null;
              AUDIO.playPlop();
              syncTankActors();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };

            card.querySelector('.js-tswap').onclick = () => {
              swapPickerUid = isPickingSwap ? null : f.uid;
              renderDrawer();
            };

            bodyEl.appendChild(card);
          });
        }
      }
    }

    else if (activePanel === 'shop') {
      titleEl.textContent = shopTab === 'discs'
        ? '🏪 Finley\'s TM / HM / TR Shop'
        : '🏪 Finley\'s Chum Bait Shop';

      // Sub-tab switcher: TM/HM/TR Discs | Chum Bait
      const subTabs = document.createElement('div');
      subTabs.className = 'btn-row';
      subTabs.style.marginBottom = '2px';

      const dBtn = document.createElement('button');
      dBtn.className = shopTab === 'discs' ? 'primary-btn' : 'btn';
      dBtn.style.flex = '1';
      dBtn.textContent = `💿 TMs / HMs / TRs (${MOVE_DISCS.length})`;
      dBtn.onclick = () => { shopTab = 'discs'; renderDrawer(); };

      const cBtn = document.createElement('button');
      cBtn.className = shopTab === 'chum' ? 'primary-btn' : 'btn';
      cBtn.style.flex = '1';
      cBtn.textContent = `✨ Chum Bait (${CHUM_TIERS.length})`;
      cBtn.onclick = () => { shopTab = 'chum'; renderDrawer(); };

      subTabs.appendChild(dBtn);
      subTabs.appendChild(cBtn);
      bodyEl.appendChild(subTabs);

      if (shopTab === 'discs') {
        // Shortcut to teach bought discs in Battle Arena
        const teachShortcut = document.createElement('button');
        teachShortcut.className = 'btn';
        teachShortcut.textContent = '⚔️ Teach Moves';
        teachShortcut.title = 'Open Battle Move Tutor to equip discs on your Tank fish';
        teachShortcut.onclick = () => openPanel('battle');
        actionsEl.appendChild(teachShortcut);

        const banner = document.createElement('div');
        banner.className = 'card card-col';
        banner.innerHTML = `
          <div class="card-title">🦑 Finley's Floating Disc Emporium</div>
          <div class="card-sub">
            <strong>💿 TMs &amp; 📘 HMs</strong> are reusable forever once bought. <strong>🔥 TRs</strong> are single-use powerhouse ultimates! Teach them to your Tank fish in <strong>⚔️ Battle → 💿 TMs / HMs / TRs</strong>.
          </div>
        `;
        bodyEl.appendChild(banner);

        const filterBar = document.createElement('div');
        filterBar.className = 'tier-filter-bar';
        const catColors = { ALL: '#e6f2fa', TM: '#5cb8ff', HM: '#5ee39a', TR: '#ffb347' };
        const catLabels = { ALL: `All (${MOVE_DISCS.length})`, TM: '💿 TMs (Reusable)', HM: '📘 HMs (Classic)', TR: '🔥 TRs (1-Use)' };
        for (const cat of ['ALL', 'TM', 'HM', 'TR']) {
          const b = document.createElement('button');
          b.className = 'tier-filter-btn' + (shopDiscFilter === cat ? ' active' : '');
          b.textContent = catLabels[cat];
          b.style.color = catColors[cat];
          if (shopDiscFilter === cat) b.style.borderColor = catColors[cat];
          b.onclick = () => { shopDiscFilter = cat; renderDrawer(); };
          filterBar.appendChild(b);
        }
        bodyEl.appendChild(filterBar);

        const slotNames = ['Slot 1 · Basic', 'Slot 2 · Elem', 'Slot 3 · Buff', 'Slot 4 · Ult'];
        const typeColors = { tide: '#63d2ff', lume: '#ffe57f', abyss: '#c278ff', astral: '#ff70e0', junk: '#9aa5b1' };
        const list = shopDiscFilter === 'ALL' ? MOVE_DISCS : MOVE_DISCS.filter(d => d.cat === shopDiscFilter);

        for (const d of list) {
          const isTR = d.cat === 'TR';
          const owned = isTR ? (state.trStock[d.id] || 0) > 0 : state.ownedDiscs.includes(d.id);
          const stock = isTR ? (state.trStock[d.id] || 0) : 0;
          const badgeColor = catColors[d.cat];
          const bundleCost = Math.round(d.cost * 3 * 0.9); // 10% off 3-pack for TRs!

          const card = document.createElement('div');
          card.className = 'card';
          card.style.borderLeft = `3px solid ${badgeColor}`;
          card.innerHTML = `
            <div class="card-info">
              <div class="card-title">
                <span class="tier-badge" style="color:${badgeColor}; border-color:${badgeColor}">${d.id}</span>
                <span>${d.name}</span>
                <span class="badge" style="color:${typeColors[d.type] || '#fff'}">${d.type.toUpperCase()}</span>
                ${isTR ? `<span class="badge">In Bag: ×${stock}</span>` : (owned ? `<span class="badge" style="color:#5ee39a">Owned ∞</span>` : '')}
              </div>
              <div class="card-sub">${d.desc} · <em>${slotNames[d.slot]}</em></div>
            </div>
            <div class="btn-row">
              ${!isTR && owned
                ? `<button class="btn" disabled>✓ Owned</button>`
                : `<button class="${state.coins >= d.cost ? 'primary-btn' : 'btn'} js-buy-one" ${state.coins < d.cost ? 'disabled' : ''}>${isTR ? '+1 ' : ''}🐚 ${d.cost}</button>`}
              ${isTR
                ? `<button class="${state.coins >= bundleCost ? 'primary-btn' : 'btn'} js-buy-three" ${state.coins < bundleCost ? 'disabled' : ''} title="3-Pack (10% off!)">+3 🐚 ${bundleCost}</button>`
                : ''}
            </div>
          `;

          const buyOne = card.querySelector('.js-buy-one');
          if (buyOne) {
            buyOne.onclick = () => {
              if (state.coins < d.cost) return;
              state.coins -= d.cost;
              if (isTR) {
                state.trStock[d.id] = (state.trStock[d.id] || 0) + 1;
              } else if (!state.ownedDiscs.includes(d.id)) {
                state.ownedDiscs.push(d.id);
              }
              AUDIO.playUpgrade();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
          }
          const buyThree = card.querySelector('.js-buy-three');
          if (buyThree) {
            buyThree.onclick = () => {
              if (state.coins < bundleCost) return;
              state.coins -= bundleCost;
              state.trStock[d.id] = (state.trStock[d.id] || 0) + 3;
              AUDIO.playUpgrade();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
          }
          bodyEl.appendChild(card);
        }
      } else {
        // Chum Bait Shop inside Shop drawer
        const hint = document.createElement('div');
        hint.className = 'card-sub';
        hint.textContent = 'Equip higher-tier Chum and click the ocean water to lure rarer, Shiny, and Mutated fish!';
        bodyEl.appendChild(hint);

        for (const ch of CHUM_TIERS) {
          const stock = ch.id === 'basic' ? Infinity : (state.chumStock[ch.id] || 0);
          const isEq = state.activeChum === ch.id;
          const card = document.createElement('div');
          card.className = 'card';
          card.style.borderLeft = `3px solid ${ch.color}`;
          card.innerHTML = `
            <div class="card-sprite">
              <div style="width:16px; height:16px; border-radius:50%; background:${ch.color}; box-shadow:0 0 10px ${ch.color};"></div>
            </div>
            <div class="card-info">
              <div class="card-title">
                <span style="color:${ch.color}">${ch.name}</span>
                <span class="badge" style="color:${ch.color}">${ch.tierLabel}</span>
                <span class="badge">${ch.id === 'basic' ? '∞' : `×${stock}`}</span>
              </div>
              <div class="card-sub">${ch.desc}</div>
            </div>
            <div class="btn-row">
              ${isEq
                ? `<button class="primary-btn" disabled>✓ Active</button>`
                : (stock > 0 ? `<button class="btn js-equip">Equip</button>` : '')}
              ${ch.packCost > 0
                ? `<button class="${state.coins >= ch.packCost ? 'primary-btn' : 'btn'} js-buy-chum" ${state.coins < ch.packCost ? 'disabled' : ''}>+${ch.packQty} (🐚${ch.packCost})</button>`
                : ''}
            </div>
          `;
          const eqBtn = card.querySelector('.js-equip');
          if (eqBtn) {
            eqBtn.onclick = () => {
              state.activeChum = ch.id;
              AUDIO.playPlop();
              updateChumPill();
              renderDrawer();
              saveState();
            };
          }
          const buyBtn = card.querySelector('.js-buy-chum');
          if (buyBtn) {
            buyBtn.onclick = () => {
              if (state.coins < ch.packCost) return;
              state.coins -= ch.packCost;
              state.chumStock[ch.id] = (state.chumStock[ch.id] || 0) + ch.packQty;
              state.activeChum = ch.id;
              AUDIO.playUpgrade();
              updateHudNumbers();
              updateChumPill();
              renderDrawer();
              saveState();
            };
          }
          bodyEl.appendChild(card);
        }
      }
    }

    else if (activePanel === 'upgrades') {
      const availSP = getAvailableSkillPoints();
      titleEl.textContent = gearTab === 'gear'
        ? '⚙️ Boat & Gear Upgrades'
        : gearTab === 'boats'
          ? `🚤 Shipyard (${state.ownedBoats.length}/${BOATS.length} Boats)`
          : gearTab === 'traps'
            ? `🪤 Seabed Traps (${state.traps.length}/${MAX_TRAPS})`
            : `🌳 Skill Tree (⭐ ${availSP} SP)`;

      // Sub-tab switcher: Gear | Boats | Traps | Skills
      const subTabs = document.createElement('div');
      subTabs.className = 'btn-row';
      subTabs.style.marginBottom = '2px';

      const gBtn = document.createElement('button');
      gBtn.className = gearTab === 'gear' ? 'primary-btn' : 'btn';
      gBtn.style.flex = '1';
      gBtn.textContent = `⚙️ Gear`;
      gBtn.onclick = () => { gearTab = 'gear'; renderDrawer(); };

      const bBtn = document.createElement('button');
      bBtn.className = gearTab === 'boats' ? 'primary-btn' : 'btn';
      bBtn.style.flex = '1';
      bBtn.textContent = `🚤 Boats`;
      bBtn.onclick = () => { gearTab = 'boats'; renderDrawer(); };

      const tReadyCount = state.traps.filter(t => Date.now() >= t.readyAt).length;
      const tBtn = document.createElement('button');
      tBtn.className = gearTab === 'traps' ? 'primary-btn' : 'btn';
      tBtn.style.flex = '1';
      tBtn.textContent = `🪤 Traps${tReadyCount > 0 ? ` (${tReadyCount}!)` : ''}`;
      tBtn.onclick = () => { gearTab = 'traps'; renderDrawer(); };

      const sBtn = document.createElement('button');
      sBtn.className = gearTab === 'skills' ? 'primary-btn' : 'btn';
      sBtn.style.flex = '1';
      sBtn.textContent = `🌳 Skills${availSP > 0 ? ` (${availSP})` : ''}`;
      sBtn.onclick = () => { gearTab = 'skills'; renderDrawer(); };

      subTabs.appendChild(gBtn);
      subTabs.appendChild(bBtn);
      subTabs.appendChild(tBtn);
      subTabs.appendChild(sBtn);
      bodyEl.appendChild(subTabs);

      if (gearTab === 'traps') {
        const readyTraps = state.traps.filter(t => Date.now() >= t.readyAt);
        if (readyTraps.length > 0) {
          const colAll = document.createElement('button');
          colAll.className = 'primary-btn';
          colAll.textContent = `🪤 Collect All (${readyTraps.length})`;
          colAll.onclick = () => {
            readyTraps.forEach(tr => collectTrap(tr));
            renderDrawer();
          };
          actionsEl.appendChild(colAll);
        }

        const hint = document.createElement('div');
        hint.className = 'card-sub';
        hint.textContent = 'Deploy up to 6 seabed traps to haul bunches of crabs, lobsters, starfish, urchins & deep-sea crawlers! Click glowing traps on the ocean floor or collect here.';
        bodyEl.appendChild(hint);

        // Deployed Traps List
        if (state.traps.length > 0) {
          const dLbl = document.createElement('div');
          dLbl.className = 'section-label';
          dLbl.textContent = `Deployed on Seabed (${state.traps.length}/${MAX_TRAPS})`;
          bodyEl.appendChild(dLbl);

          const now = Date.now();
          state.traps.forEach((tr, idx) => {
            const tier = getTrapById(tr.tierId);
            const remSec = Math.max(0, Math.ceil((tr.readyAt - now) / 1000));
            const ready = remSec <= 0;
            const card = document.createElement('div');
            card.className = 'card';
            card.style.borderLeft = `3px solid ${tier.color}`;
            card.innerHTML = `
              <div class="card-info">
                <div class="card-title" style="color:${tier.color}">${tier.name} ${ready ? '<span class="badge" style="color:#ffe57f">READY!</span>' : `<span class="badge">${remSec}s</span>`}</div>
                <div class="card-sub">Hauls ${tier.minCatch}–${tier.maxCatch} bottom dwellers per check</div>
              </div>
              <div class="btn-row">
                ${ready ? `<button class="primary-btn js-col-tr">🪤 Haul</button>` : ''}
                <button class="btn js-rem-tr" title="Scrap trap (50% refund)">✕</button>
              </div>
            `;
            const colBtn = card.querySelector('.js-col-tr');
            if (colBtn) colBtn.onclick = () => { collectTrap(tr); renderDrawer(); };
            card.querySelector('.js-rem-tr').onclick = () => {
              state.traps.splice(idx, 1);
              state.coins += Math.floor(tier.cost * 0.5);
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
            bodyEl.appendChild(card);
          });
        }

        // Buy New Traps Catalog
        const shopLbl = document.createElement('div');
        shopLbl.className = 'section-label';
        shopLbl.textContent = 'Buy Seabed Traps';
        bodyEl.appendChild(shopLbl);

        for (const t of TRAP_TIERS) {
          const full = state.traps.length >= MAX_TRAPS;
          const canBuy = !full && state.coins >= t.cost;
          const card = document.createElement('div');
          card.className = 'card';
          card.style.borderLeft = `3px solid ${t.color}`;
          card.innerHTML = `
            <div class="card-info">
              <div class="card-title" style="color:${t.color}">🪤 ${t.name}</div>
              <div class="card-sub">${t.desc}</div>
            </div>
            <button class="${canBuy ? 'primary-btn' : 'btn'} js-buy-tr" ${canBuy ? '' : 'disabled'}>
              ${full ? 'Max (6/6)' : `🐚 ${t.cost.toLocaleString()}`}
            </button>
          `;
          card.querySelector('.js-buy-tr').onclick = () => {
            if (!canBuy) return;
            state.coins -= t.cost;
            // Spread traps neatly across ocean floor
            const slotX = 0.14 + (state.traps.length / MAX_TRAPS) * 0.72 + (Math.random() - 0.5) * 0.04;
            state.traps.push({
              uid: 'tr_' + Math.random().toString(36).slice(2, 8),
              tierId: t.id,
              xNorm: Math.max(0.10, Math.min(0.90, slotX)),
              readyAt: Date.now() + t.intervalSec * 1000
            });
            AUDIO.playUpgrade();
            updateHudNumbers();
            renderDrawer();
            saveState();
          };
          bodyEl.appendChild(card);
        }
      } else if (gearTab === 'boats') {
        const hint = document.createElement('div');
        hint.className = 'card-sub';
        hint.textContent = 'Unlock & equip 10 unique pixel-art vessels! Each boat changes your trawler on the waves and grants permanent passive bonuses.';
        bodyEl.appendChild(hint);

        for (const b of BOATS) {
          const owned = state.ownedBoats.includes(b.id);
          const equipped = state.activeBoat === b.id;
          const card = document.createElement('div');
          card.className = 'card';
          card.style.borderLeft = `3px solid ${b.glow}`;
          card.innerHTML = `
            <div class="card-sprite" style="width:58px"><img src="${SPRITES.getBoatDataUrl(b.id)}" style="max-width:54px; max-height:34px;" /></div>
            <div class="card-info">
              <div class="card-title">
                <span style="color:${b.glow}">${b.name}</span>
                ${equipped ? '<span class="badge" style="color:#5ee39a">Active</span>' : owned ? '<span class="badge">Owned</span>' : ''}
              </div>
              <div class="card-sub">${b.desc}</div>
            </div>
            <div class="btn-row">
              ${equipped
                ? `<button class="primary-btn" disabled>✓ Sailing</button>`
                : owned
                  ? `<button class="btn js-eq-boat">Equip</button>`
                  : `<button class="${state.coins >= b.cost ? 'primary-btn' : 'btn'} js-buy-boat" ${state.coins < b.cost ? 'disabled' : ''}>🐚 ${b.cost.toLocaleString()}</button>`}
            </div>
          `;
          const eqBtn = card.querySelector('.js-eq-boat');
          if (eqBtn) {
            eqBtn.onclick = () => {
              state.activeBoat = b.id;
              AUDIO.playPlop();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
          }
          const buyBtn = card.querySelector('.js-buy-boat');
          if (buyBtn) {
            buyBtn.onclick = () => {
              if (state.coins < b.cost) return;
              state.coins -= b.cost;
              state.ownedBoats.push(b.id);
              state.activeBoat = b.id;
              AUDIO.playUpgrade();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
          }
          bodyEl.appendChild(card);
        }
      } else if (gearTab === 'gear') {
        for (const grp of UPGRADE_GROUPS) {
          const grpLbl = document.createElement('div');
          grpLbl.className = 'section-label';
          grpLbl.style.color = grp.color;
          grpLbl.style.borderBottom = `1px solid rgba(255,255,255,0.08)`;
          grpLbl.style.paddingBottom = '3px';
          grpLbl.textContent = grp.label;
          bodyEl.appendChild(grpLbl);

          const items = UPGRADES.filter(u => u.group === grp.id);
          for (const u of items) {
            const lvl = state.upgrades[u.id] || 0;
            const isMax = lvl >= u.maxLevel;
            const cost = getUpgradeCost(u.id, lvl);
            const card = document.createElement('div');
            card.className = 'card';
            card.style.borderLeft = `3px solid ${grp.color}`;
            card.innerHTML = `
              <div class="card-sprite" style="font-size:20px">${u.icon}</div>
              <div class="card-info">
                <div class="card-title">${u.name} <span class="badge">Lv ${lvl}/${u.maxLevel}</span></div>
                <div class="card-sub">${u.levels[lvl]} — ${u.desc}</div>
              </div>
              <button class="${!isMax && state.coins >= cost ? 'primary-btn' : 'btn'} js-buy" ${isMax || state.coins < cost ? 'disabled' : ''}>
                ${isMax ? 'MAX' : `🐚 ${cost}`}
              </button>
            `;
            card.querySelector('.js-buy').onclick = () => {
              if (isMax || state.coins < cost) return;
              state.coins -= cost;
              state.upgrades[u.id] = lvl + 1;
              AUDIO.playUpgrade();
              renderZones();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
            bodyEl.appendChild(card);
          }
        }
      } else if (gearTab === 'chum') {
        const hint = document.createElement('div');
        hint.className = 'card-sub';
        hint.textContent = 'Equip higher-tier Chum and click the ocean water to lure rarer, Shiny, and Mutated fish!';
        bodyEl.appendChild(hint);

        for (const ch of CHUM_TIERS) {
          const stock = ch.id === 'basic' ? Infinity : (state.chumStock[ch.id] || 0);
          const isEq = state.activeChum === ch.id;
          const card = document.createElement('div');
          card.className = 'card';
          card.style.borderLeft = `3px solid ${ch.color}`;
          card.innerHTML = `
            <div class="card-sprite">
              <div style="width:16px; height:16px; border-radius:50%; background:${ch.color}; box-shadow:0 0 10px ${ch.color};"></div>
            </div>
            <div class="card-info">
              <div class="card-title">
                <span style="color:${ch.color}">${ch.name}</span>
                <span class="badge" style="color:${ch.color}">${ch.tierLabel}</span>
                <span class="badge">${ch.id === 'basic' ? '∞' : `×${stock}`}</span>
              </div>
              <div class="card-sub">${ch.desc}</div>
            </div>
            <div class="btn-row">
              ${isEq
                ? `<button class="primary-btn" disabled>✓ Active</button>`
                : (stock > 0 ? `<button class="btn js-equip">Equip</button>` : '')}
              ${ch.packCost > 0
                ? `<button class="${state.coins >= ch.packCost ? 'primary-btn' : 'btn'} js-buy-chum" ${state.coins < ch.packCost ? 'disabled' : ''}>+${ch.packQty} (🐚${ch.packCost})</button>`
                : ''}
            </div>
          `;
          const eqBtn = card.querySelector('.js-equip');
          if (eqBtn) {
            eqBtn.onclick = () => {
              state.activeChum = ch.id;
              AUDIO.playPlop();
              updateChumPill();
              renderDrawer();
              saveState();
            };
          }
          const buyBtn = card.querySelector('.js-buy-chum');
          if (buyBtn) {
            buyBtn.onclick = () => {
              if (state.coins < ch.packCost) return;
              state.coins -= ch.packCost;
              state.chumStock[ch.id] = (state.chumStock[ch.id] || 0) + ch.packQty;
              state.activeChum = ch.id;
              AUDIO.playUpgrade();
              updateHudNumbers();
              updateChumPill();
              renderDrawer();
              saveState();
            };
          }
          bodyEl.appendChild(card);
        }
      } else {
        // Free Respec button in header
        if (state.skills.length > 0) {
          const respecBtn = document.createElement('button');
          respecBtn.className = 'btn';
          respecBtn.textContent = '↺ Respec';
          respecBtn.title = 'Refund all spent Skill Points for free';
          respecBtn.onclick = () => {
            state.skills = [];
            AUDIO.playPlop();
            updateHudNumbers();
            renderDrawer();
            saveState();
          };
          actionsEl.appendChild(respecBtn);
        }

        const infoCard = document.createElement('div');
        infoCard.className = 'card card-col';
        infoCard.innerHTML = `
          <div class="card-title">Available Skill Points: <span style="color:var(--accent-warm)">⭐ ${availSP}</span> <span class="badge">${getSpentSkillPoints()}/${getTotalSkillPointsEarned()} Spent</span></div>
          <div class="card-sub">Earn ⭐ SP by catching fish (every 25), discovering species (every 3), winning battles (every 2), and hatching eggs (every 2).</div>
        `;
        bodyEl.appendChild(infoCard);

        const tree = document.createElement('div');
        tree.className = 'skill-tree-grid';

        for (const br of SKILL_BRANCHES) {
          const col = document.createElement('div');
          col.className = 'skill-branch';
          const bTitle = document.createElement('div');
          bTitle.className = 'skill-branch-title';
          bTitle.style.color = br.color;
          bTitle.textContent = br.name;
          col.appendChild(bTitle);

          const branchSkills = SKILLS.filter(s => s.branch === br.id).sort((a, b) => a.tier - b.tier);
          branchSkills.forEach((sk, idx) => {
            const unlocked = hasSkill(sk.id);
            const reqMet = !sk.req || hasSkill(sk.req);
            const canBuy = !unlocked && reqMet && availSP >= sk.cost;

            if (idx > 0) {
              const conn = document.createElement('div');
              conn.className = 'skill-connector' + (reqMet ? ' lit' : '');
              col.appendChild(conn);
            }

            const node = document.createElement('button');
            node.className = 'skill-node' + (unlocked ? ' unlocked' : !reqMet ? ' locked' : '');
            node.disabled = unlocked || !canBuy;
            node.innerHTML = `
              <div class="skill-node-icon">${sk.icon}</div>
              <div class="skill-node-name" style="color:${unlocked ? '#5ee39a' : br.color}">${sk.name}</div>
              <div class="skill-node-desc">${sk.desc}</div>
              <div class="skill-node-cost">${unlocked ? '✓ ACTIVE' : `⭐ ${sk.cost} SP`}</div>
            `;
            node.onclick = () => {
              if (!canBuy) return;
              state.skills.push(sk.id);
              AUDIO.playUpgrade();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
            col.appendChild(node);
          });
          tree.appendChild(col);
        }
        bodyEl.appendChild(tree);
      }
    }

    else if (activePanel === 'decor') {
      titleEl.textContent = `🌿 Aquarium Decor (+${Math.round((getDecorBonusMult() - 1) * 100)}% Coins)`;

      // Tank Themes
      const tLbl = document.createElement('div');
      tLbl.className = 'section-label';
      tLbl.textContent = 'Tank Substrate & Lighting';
      bodyEl.appendChild(tLbl);

      const themeRow = document.createElement('div');
      themeRow.className = 'btn-row';
      for (const th of TANK_THEMES) {
        const owned = state.ownedThemes.includes(th.id);
        const active = state.activeTheme === th.id;
        const b = document.createElement('button');
        b.className = active ? 'primary-btn' : 'btn';
        b.textContent = active ? `✓ ${th.name}` : owned ? th.name : `${th.name} (🐚${th.cost})`;
        b.disabled = !owned && state.coins < th.cost;
        b.onclick = () => {
          if (!owned) {
            if (state.coins < th.cost) return;
            state.coins -= th.cost;
            state.ownedThemes.push(th.id);
            AUDIO.playUpgrade();
          }
          state.activeTheme = th.id;
          updateHudNumbers();
          renderDrawer();
          saveState();
        };
        themeRow.appendChild(b);
      }
      bodyEl.appendChild(themeRow);

      // Tiered Shop Decorations (Sequential Tier Unlocks: Tier 1 -> Tier 4)
      const unlockedTier = state.decorTierUnlocked || 1;
      for (const dtInfo of DECOR_TIERS) {
        const isUnlocked = dtInfo.tier <= unlockedTier;
        const isNext = dtInfo.tier === unlockedTier + 1;
        const tierItems = DECORATIONS.filter(d => d.tier === dtInfo.tier);

        const tierHeader = document.createElement('div');
        tierHeader.className = 'card';
        tierHeader.style.borderLeft = `3px solid ${dtInfo.color}`;
        tierHeader.style.marginTop = '4px';
        tierHeader.innerHTML = `
          <div class="card-info">
            <div class="card-title" style="color:${dtInfo.color}">
              ${isUnlocked ? '✓' : '🔒'} ${dtInfo.name}
            </div>
            <div class="card-sub">${dtInfo.desc}</div>
          </div>
          ${isUnlocked
            ? `<span class="badge" style="color:${dtInfo.color}">Unlocked</span>`
            : isNext
              ? `<button class="${state.coins >= dtInfo.unlockCost ? 'primary-btn' : 'btn'} js-unlock-tier" ${state.coins < dtInfo.unlockCost ? 'disabled' : ''}>🔓 Unlock (🐚 ${dtInfo.unlockCost})</button>`
              : `<span class="badge">Requires Tier ${dtInfo.tier - 1}</span>`}
        `;

        const unlockBtn = tierHeader.querySelector('.js-unlock-tier');
        if (unlockBtn) {
          unlockBtn.onclick = () => {
            if (state.coins < dtInfo.unlockCost) return;
            state.coins -= dtInfo.unlockCost;
            state.decorTierUnlocked = dtInfo.tier;
            AUDIO.playUpgrade();
            updateHudNumbers();
            renderDrawer();
            saveState();
          };
        }
        bodyEl.appendChild(tierHeader);

        // Render items inside this tier (locked tiers show dimmed previews!)
        for (const d of tierItems) {
          const count = state.placedDecor.filter(x => x.id === d.id).length;
          const card = document.createElement('div');
          card.className = 'card';
          if (!isUnlocked) card.style.opacity = '0.45';
          card.innerHTML = `
            <div class="card-sprite"><img src="${SPRITES.getDecorDataUrl(d.id)}" /></div>
            <div class="card-info">
              <div class="card-title">${d.name} ${count ? `<span class="badge">×${count}</span>` : ''}</div>
              <div class="card-sub">${d.bonus} · ${d.desc}</div>
            </div>
            <div class="btn-row">
              ${isUnlocked && count > 0 ? `<button class="btn js-rem" title="Remove one">−</button>` : ''}
              ${isUnlocked
                ? `<button class="${state.coins >= d.cost ? 'primary-btn' : 'btn'} js-add" ${state.coins < d.cost ? 'disabled' : ''}>🐚 ${d.cost}</button>`
                : `<button class="btn" disabled>🔒 Tier ${dtInfo.tier}</button>`}
            </div>
          `;
          if (isUnlocked) {
            card.querySelector('.js-add').onclick = () => {
              if (state.coins < d.cost) return;
              state.coins -= d.cost;
              state.placedDecor.push({
                uid: 'd_' + Math.random().toString(36).slice(2, 8),
                id: d.id,
                xNorm: 0.12 + Math.random() * 0.76
              });
              AUDIO.playPlop();
              updateHudNumbers();
              renderDrawer();
              saveState();
            };
            const remBtn = card.querySelector('.js-rem');
            if (remBtn) {
              remBtn.onclick = () => {
                const idx = state.placedDecor.findIndex(x => x.id === d.id);
                if (idx >= 0) {
                  state.placedDecor.splice(idx, 1);
                  state.coins += Math.floor(d.cost * 0.5);
                  updateHudNumbers();
                  renderDrawer();
                  saveState();
                }
              };
            }
          }
          bodyEl.appendChild(card);
        }
      }
    }

    else if (activePanel === 'trade') {
      titleEl.textContent = '🍾 Trade & Bottle Mail';
      refreshSailorOffers(false);

      // Section 1: Friend Bottle Mail
      const fLbl = document.createElement('div');
      fLbl.className = 'section-label';
      fLbl.textContent = 'Trade with Friends (Bottle Mail Codes)';
      bodyEl.appendChild(fLbl);

      const bottleCard = document.createElement('div');
      bottleCard.className = 'card card-col';
      const bucketOpts = state.bucket.map((f, i) => {
        const sp = getSpeciesById(f.speciesId);
        return `<option value="${i}">${f.shiny ? '✨ ' : ''}${sp.name} (${f.cm}cm)</option>`;
      }).join('');

      bottleCard.innerHTML = `
        <div class="card-sub">Send any fish from your bucket to a friend as a copyable Bottle Mail code, or unwrap one they sent you!</div>
        <div style="display:flex; gap:6px; align-items:center;">
          <input id="inp-captain" class="text-input" style="max-width:140px" value="${escapeHtml(state.captainName)}" placeholder="Captain Name" maxlength="24" />
          <select id="sel-gift-fish" class="text-input" style="flex:1">
            ${bucketOpts || '<option value="">Bucket is empty</option>'}
          </select>
          <button id="btn-pack-bottle" class="primary-btn" ${state.bucket.length === 0 ? 'disabled' : ''}>Pack 🍾</button>
        </div>
        ${lastBottleCode ? `
          <div class="card-sub" style="color:var(--accent-good)">Bottle sealed! Copy & send to a friend:</div>
          <input id="out-bottle-code" class="code-box" readonly value="${escapeHtml(lastBottleCode)}" />
        ` : ''}
        <div style="display:flex; gap:6px; margin-top:4px;">
          <input id="inp-bottle-code" class="text-input" placeholder="Paste friend's FISH-... code here" />
          <button id="btn-open-bottle" class="btn">Unwrap</button>
        </div>
        <div id="bottle-msg" class="card-sub"></div>
      `;

      bottleCard.querySelector('#inp-captain').onchange = (e) => {
        state.captainName = e.target.value.trim() || 'Capt. Cozy';
        saveState();
      };
      bottleCard.querySelector('#btn-pack-bottle').onclick = () => {
        const sel = bottleCard.querySelector('#sel-gift-fish');
        const idx = parseInt(sel.value, 10);
        if (isNaN(idx) || !state.bucket[idx]) return;
        const fish = state.bucket.splice(idx, 1)[0];
        lastBottleCode = encodeBottleCode(fish);
        AUDIO.playPlop();
        updateHudNumbers();
        renderDrawer();
        saveState();
      };
      const outBox = bottleCard.querySelector('#out-bottle-code');
      if (outBox) {
        outBox.onclick = () => {
          outBox.select();
          navigator.clipboard?.writeText(outBox.value).catch(() => {});
        };
      }
      bottleCard.querySelector('#btn-open-bottle').onclick = () => {
        const code = bottleCard.querySelector('#inp-bottle-code').value;
        const msgEl = bottleCard.querySelector('#bottle-msg');
        const res = decodeBottleCode(code);
        if (res.error) {
          msgEl.style.color = '#ff7b7b';
          msgEl.textContent = res.error;
        } else {
          state.bucket.unshift(res.fish);
          recordDiscovery(res.fish);
          AUDIO.playCatch('rare', res.fish.shiny);
          showCatchToast(res.fish);
          updateHudNumbers();
          saveState();
          renderDrawer();
        }
      };
      bodyEl.appendChild(bottleCard);

      // Section 2: Wandering Sailor Pen-Pals
      const sLbl = document.createElement('div');
      sLbl.className = 'section-label';
      sLbl.style.display = 'flex';
      sLbl.style.justifyContent = 'space-between';
      sLbl.innerHTML = `<span>Wandering Sailor Pen-Pals</span>`;
      const refBtn = document.createElement('button');
      refBtn.className = 'btn';
      refBtn.textContent = '↻ New Offers';
      refBtn.onclick = () => { refreshSailorOffers(true); renderDrawer(); saveState(); };
      actionsEl.appendChild(refBtn);
      bodyEl.appendChild(sLbl);

      for (const off of state.sailorOffers) {
        const sailor = SAILORS.find(s => s.id === off.sailorId) || SAILORS[0];
        const wantSp = getSpeciesById(off.wantSpeciesId);
        const rewardSp = getSpeciesById(off.rewardSpeciesId);
        const matchIdx = state.bucket.findIndex(f => f.speciesId === off.wantSpeciesId);
        const canTrade = !off.completed && matchIdx >= 0;

        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
          <div class="card-sprite" style="font-size:22px">${sailor.avatar}</div>
          <div class="card-info">
            <div class="card-title">${sailor.name}</div>
            <div class="card-sub">
              Wants: ${tierBadgeHtml(wantSp.rarity)} <strong style="color:${getTier(wantSp.rarity).color}">${wantSp.name}</strong><br/>
              Offers: ${
                off.rewardType === 'coins'
                  ? `<strong style="color:var(--accent-warm)">🐚 ${off.rewardCoins}</strong>`
                  : `${tierBadgeHtml(rewardSp.rarity)} <strong style="color:${getTier(rewardSp.rarity).color}">${off.rewardShiny ? '✨ ' : ''}${rewardSp.name}</strong>`
              }
            </div>
          </div>
          <button class="${canTrade ? 'primary-btn' : 'btn'} js-trade" ${!canTrade ? 'disabled' : ''}>
            ${off.completed ? 'Traded ✓' : matchIdx >= 0 ? 'Swap' : 'Need Fish'}
          </button>
        `;
        card.querySelector('.js-trade').onclick = () => {
          if (!canTrade) return;
          state.bucket.splice(matchIdx, 1);
          off.completed = true;
          if (off.rewardType === 'coins') {
            state.coins += off.rewardCoins;
            AUDIO.playCoin();
          } else {
            const gift = createFishInstance(off.rewardSpeciesId, {
              shiny: off.rewardShiny,
              fromCaptain: sailor.name
            });
            state.bucket.unshift(gift);
            recordDiscovery(gift);
            AUDIO.playCatch(rewardSp.rarity, gift.shiny);
            showCatchToast(gift);
          }
          updateHudNumbers();
          renderDrawer();
          saveState();
        };
        bodyEl.appendChild(card);
      }
    }

    else if (activePanel === 'breed') {
      window.FISH_BREEDING.renderBreedingPanel(
        titleEl,
        actionsEl,
        bodyEl,
        {
          state,
          getTankCapacity,
          createFishInstance,
          recordDiscovery,
          syncTankActors,
          showCatchToast,
          updateHudNumbers,
          saveState
        },
        renderDrawer
      );
    }

    else if (activePanel === 'battle') {
      window.FISH_BATTLE.renderBattlePanel(
        titleEl,
        actionsEl,
        bodyEl,
        {
          state,
          tierBadgeHtml,
          createFishInstance,
          recordDiscovery,
          updateHudNumbers,
          saveState
        },
        renderDrawer
      );
    }

    else if (activePanel === 'guide') {
      const foundCount = Object.keys(state.discovered).length;
      titleEl.textContent = `📖 Field Guide (${foundCount}/${SPECIES.length})`;

      // Color-coded Tier Filter Bar (All + Trash -> Divine)
      const filterBar = document.createElement('div');
      filterBar.className = 'tier-filter-bar';
      const filters = ['all', ...TIER_ORDER];
      for (const fId of filters) {
        const btn = document.createElement('button');
        const rar = fId === 'all' ? null : getTier(fId);
        btn.className = 'tier-filter-btn' + (guideTierFilter === fId ? ' active' : '');
        btn.textContent = fId === 'all' ? `All (${SPECIES.length})` : rar.label;
        if (rar) {
          btn.style.color = rar.color;
          if (guideTierFilter === fId) btn.style.borderColor = rar.color;
        }
        btn.onclick = () => {
          guideTierFilter = fId;
          renderDrawer();
        };
        filterBar.appendChild(btn);
      }
      bodyEl.appendChild(filterBar);

      const grid = document.createElement('div');
      grid.className = 'guide-grid';

      const list = guideTierFilter === 'all'
        ? SPECIES
        : SPECIES.filter(s => s.rarity === guideTierFilter);

      for (const sp of list) {
        const rec = state.discovered[sp.id];
        const rar = getTier(sp.rarity);
        const zone = ZONES.find(z => z.id === sp.zone);
        const card = document.createElement('div');
        card.className = 'guide-card' + (rec ? '' : ' locked');
        card.style.borderTop = `2px solid ${rar.color}`;
        card.innerHTML = `
          <div class="guide-top">
            <div class="card-sprite">
              ${rec ? `<img src="${SPRITES.getFishDataUrl(sp.id, rec.shiny)}" />` : '<span style="font-size:16px">?</span>'}
            </div>
            <div style="min-width:0">
              <div class="card-title" style="font-size:12px; color:${rec ? rar.color : '#8aa7be'}">
                ${rec ? sp.name : '???'} ${rec && rec.shiny ? '✨' : ''}
              </div>
              <div class="card-sub" style="display:flex; align-items:center; gap:4px; flex-wrap:wrap; margin-top:3px;">
                ${tierBadgeHtml(sp.rarity)}
                <span>${zone.name.split(' ')[0]}</span>
              </div>
            </div>
          </div>
          <div class="card-sub">${rec ? sp.desc : 'Undiscovered deep-sea curiosity.'}</div>
          ${rec ? `<div class="card-sub" style="color:#cbeaff">Caught: ${rec.count} · Best: ${rec.maxCm}cm${rec.maxKg ? ` · ⚖️ ${formatWeight(rec.maxKg)}` : ''}</div>` : ''}
        `;
        grid.appendChild(card);
      }
      bodyEl.appendChild(grid);
    }
  }

  // ---- Wire Top Bar Controls ----
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => openPanel(btn.dataset.panel);
  });
  document.getElementById('drawer-close').onclick = closeDrawer;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      if (photoModalEl && !photoModalEl.classList.contains('hidden')) {
        photoModalEl.classList.add('hidden');
      }
    }
    if ((e.key === 'p' || e.key === 'P') && inspectedTankFish && document.activeElement?.tagName !== 'INPUT') {
      openTrophyPhoto(inspectedTankFish);
    }
  });

  const btnAudio = document.getElementById('btn-audio');
  function syncAudioBtn() {
    AUDIO.setEnabled(state.audioEnabled);
    btnAudio.textContent = state.audioEnabled ? '🔊' : '🔇';
  }
  btnAudio.onclick = () => {
    state.audioEnabled = !state.audioEnabled;
    syncAudioBtn();
    if (state.audioEnabled) AUDIO.playPlop();
    saveState();
  };

  const btnMode = document.getElementById('btn-mode');
  function syncMode() {
    document.body.classList.toggle('mode-strip', state.stripMode);
    document.body.classList.toggle('mode-full', !state.stripMode);
    btnMode.textContent = state.stripMode ? '⤢' : '⤡';
    btnMode.title = state.stripMode ? 'Expand to Full Aquarium View' : 'Dock to Bottom Strip Mode';
    setTimeout(resizeCanvases, 270);
  }
  btnMode.onclick = () => {
    state.stripMode = !state.stripMode;
    syncMode();
    saveState();
  };

  document.getElementById('offline-ok').onclick = () => {
    document.getElementById('offline-modal').classList.add('hidden');
    updateHudNumbers();
    if (activePanel) renderDrawer();
    saveState();
  };

  // Quick Chum Pill on Ocean Canvas: cycles through owned chums (or opens Chum Shop if only basic)
  const chumPillBtn = document.getElementById('btn-chum-pill');
  if (chumPillBtn) {
    chumPillBtn.onclick = (e) => {
      e.stopPropagation();
      const owned = CHUM_TIERS.filter(c => c.id === 'basic' || (state.chumStock[c.id] || 0) > 0);
      if (owned.length <= 1) {
        shopTab = 'chum';
        openPanel('shop');
        return;
      }
      const curIdx = owned.findIndex(c => c.id === state.activeChum);
      state.activeChum = owned[(curIdx + 1) % owned.length].id;
      AUDIO.playPlop();
      updateChumPill();
      if (activePanel === 'upgrades' && gearTab === 'chum') renderDrawer();
      saveState();
    };
  }

  // ---- Boot & Main Loop ----
  syncAudioBtn();
  syncMode();
  resizeCanvases();
  renderZones();
  syncTankActors();
  updateHudNumbers();
  updateChumPill();
  refreshSailorOffers(false);
  checkOfflineProgress();

  // Seed initial ocean fish so water feels immediately alive
  for (let i = 0; i < 6; i++) {
    spawnOceanFish();
    oceanFish[oceanFish.length - 1].x = 40 + Math.random() * Math.max(120, oceanW - 80);
  }

  // Give starter tank 1 cozy Lantern Anchovy on brand-new save so aquarium isn't empty
  if (state.totalCaught === 0 && state.tank.length === 0) {
    const starter = createFishInstance('lantern_anchovy', { shiny: false });
    recordDiscovery(starter);
    state.tank.push(starter);
    syncTankActors();
    updateHudNumbers();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    drawOcean();
    drawTank();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  setInterval(saveState, 5000);
  setInterval(() => {
    if (activePanel === 'breed' && state.eggs && state.eggs.length > 0) {
      renderDrawer();
    }
    if (activePanel === 'upgrades' && gearTab === 'traps' && state.traps && state.traps.length > 0) {
      renderDrawer();
    }
  }, 1000);
})();
