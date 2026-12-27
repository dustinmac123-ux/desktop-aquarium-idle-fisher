// ============================================================================
// Abyssal Trawler — Pokémon / Digimon RPG Aquarium Battle Arena
// Features: 4-Command RPG Menu (FIGHT/BAG/PARTY/DIGI-SURGE), Mega-Evolution
// Burst, Mid-Battle Net Ball Catching, Status Effects, Multi-Fish Rival Duels,
// and Humorous Fish TMs / HMs / TRs
// ============================================================================

window.FISH_BATTLE = (() => {
  const { ZONES, RARITIES, SPECIES, SAILORS, MOVE_DISCS, getSpeciesById, getMutationById, getMoveDiscById } = window.FISH_DATA;
  const SPRITES = window.SPRITES;
  const AUDIO = window.COZY_AUDIO;

  // Elemental Ocean Types with classic rock-paper-scissors effectiveness
  const TYPES = {
    tide:   { id: 'tide',   label: '💧 Tide',   color: '#63d2ff', beats: 'abyss'  },
    lume:   { id: 'lume',   label: '⚡ Lume',   color: '#ffe57f', beats: 'tide'   },
    abyss:  { id: 'abyss',  label: '🌑 Abyss',  color: '#c278ff', beats: 'astral' },
    astral: { id: 'astral', label: '✨ Astral', color: '#ff70e0', beats: 'lume'   },
    junk:   { id: 'junk',   label: '🔩 Junk',   color: '#9aa5b1', beats: null     }
  };

  const STATUS_META = {
    poison:   { label: '☠️ PSN', color: '#80ff66', bg: 'rgba(128,255,102,0.18)' },
    paralyze: { label: '⚡ PAR', color: '#fff066', bg: 'rgba(255,240,102,0.18)' },
    burn:     { label: '🔥 BRN', color: '#ff6b4a', bg: 'rgba(255,107,74,0.18)'  }
  };

  function getFishType(species) {
    if (!species) return TYPES.tide;
    if (species.rarity === 'trash') return TYPES.junk;
    if (species.zone === 'shallows') return TYPES.tide;
    if (species.zone === 'twilight') return TYPES.lume;
    if (species.zone === 'midnight') return TYPES.abyss;
    return TYPES.astral;
  }

  function getTypeMultiplier(atkTypeId, defTypeId) {
    const atk = TYPES[atkTypeId];
    const def = TYPES[defTypeId];
    if (!atk || !def) return 1.0;
    if (atk.beats === def.id) return 1.5;
    if (def.beats === atk.id) return 0.72;
    return 1.0;
  }

  function hasSkill(state, id) {
    return state && Array.isArray(state.skills) && state.skills.includes(id);
  }

  // Compute battle stats from species tier, shiny/trophy, mutation, level, and skills
  function computeStats(fish, state = null) {
    const sp = getSpeciesById(fish.speciesId);
    const rar = RARITIES[sp ? sp.rarity : 'common'] || RARITIES.common;
    const mut = getMutationById(fish.mutation);
    const lvl = fish.level || 1;
    const tierScale = 1 + rar.rank * 0.24;
    const trophyBonus = fish.trophy ? 1.15 : 1.0;
    const shinyBonus = fish.shiny ? 1.2 : 1.0;
    const mult = tierScale * trophyBonus * shinyBonus;

    let maxHp = Math.round((34 + lvl * 8 + (rar.id === 'trash' ? 14 : 0)) * mult * (mut ? mut.hpMult : 1));
    let atk   = Math.round((10 + lvl * 2.6) * mult * (mut ? mut.atkMult : 1));
    let def   = Math.round((6 + lvl * 1.8) * mult * (mut ? mut.defMult : 1));
    const spd = Math.round((10 + (sp ? sp.speed * 10 : 6) + lvl * 1.5) * (mut ? mut.spdMult : 1));

    if (state && hasSkill(state, 'iron_scales')) {
      maxHp = Math.round(maxHp * 1.15);
      def   = Math.round(def * 1.15);
    }
    if (state && hasSkill(state, 'sharp_fins')) {
      atk   = Math.round(atk * 1.18);
    }

    return { maxHp, atk, def, spd, lvl, type: getFishType(sp), sp, rar, mut };
  }

  function xpForNextLevel(lvl) {
    return Math.round(25 + lvl * 18);
  }

  function getMovesForType(typeId) {
    const moveSets = {
      tide: [
        { id: 'basic', name: 'Fin Slap',       type: 'junk', power: 1.0,  kind: 'dmg',  desc: 'Quick neutral splash hit.' },
        { id: 'elem',  name: 'Bubble Jet',     type: 'tide', power: 1.25, kind: 'dmg',  desc: 'Tide attack (1.5× vs Abyss).' },
        { id: 'buff',  name: 'Foam Shield',    type: 'tide', power: 0.32, kind: 'heal', desc: 'Heal 32% HP & +20% ATK.' },
        { id: 'ult',   name: 'Tidal Surge',    type: 'tide', power: 1.75, kind: 'ult',  desc: 'Heavy Tide blast (2-turn CD).' }
      ],
      lume: [
        { id: 'basic', name: 'Tail Flick',     type: 'junk', power: 1.0,  kind: 'dmg',  desc: 'Quick neutral tail strike.' },
        { id: 'elem',  name: 'Biolume Flash',  type: 'lume', power: 1.25, kind: 'dmg',  desc: 'Lume attack (1.5× vs Tide · Paralyze).' },
        { id: 'buff',  name: 'Glow Up',        type: 'lume', power: 0.30, kind: 'heal', desc: 'Heal 30% HP & +25% ATK.' },
        { id: 'ult',   name: 'Prism Beam',     type: 'lume', power: 1.75, kind: 'ult',  desc: 'Dazzling Lume beam (2-turn CD).' }
      ],
      abyss: [
        { id: 'basic', name: 'Deep Chomp',     type: 'junk',  power: 1.0,  kind: 'dmg',  desc: 'Reliable snapping bite.' },
        { id: 'elem',  name: 'Void Crush',     type: 'abyss', power: 1.25, kind: 'dmg',  desc: 'Abyss attack (1.5× vs Astral · Poison).' },
        { id: 'buff',  name: 'Ink Shroud',     type: 'abyss', power: 0.32, kind: 'heal', desc: 'Heal 32% HP & +20% ATK.' },
        { id: 'ult',   name: 'Abyssal Lure',   type: 'abyss', power: 1.75, kind: 'ult',  desc: 'Crushing pressure wave (2-turn CD).' }
      ],
      astral: [
        { id: 'basic', name: 'Stardust Tap',   type: 'junk',   power: 1.0,  kind: 'dmg',  desc: 'Crisp cosmic fin jab.' },
        { id: 'elem',  name: 'Nebula Pulse',   type: 'astral', power: 1.25, kind: 'dmg',  desc: 'Astral attack (1.5× vs Lume · Burn).' },
        { id: 'buff',  name: 'Aether Mend',    type: 'astral', power: 0.35, kind: 'heal', desc: 'Heal 35% HP & +20% ATK.' },
        { id: 'ult',   name: 'Supernova Fin',  type: 'astral', power: 1.80, kind: 'ult',  desc: 'Radiant Astral burst (2-turn CD).' }
      ],
      junk: [
        { id: 'basic', name: 'Clank Bonk',     type: 'junk', power: 1.05, kind: 'dmg',  desc: 'Surprisingly solid bonk.' },
        { id: 'elem',  name: 'Rusty Toss',     type: 'junk', power: 1.22, kind: 'dmg',  desc: 'Neutral scrape that never misses.' },
        { id: 'buff',  name: 'Barnacle Coat',  type: 'junk', power: 0.38, kind: 'heal', desc: 'Patch up 38% HP & +15% ATK.' },
        { id: 'ult',   name: 'Soggy Slam',     type: 'junk', power: 1.65, kind: 'ult',  desc: 'Heavy soggy impact (2-turn CD).' }
      ]
    };
    return moveSets[typeId] || moveSets.tide;
  }

  function getMovesForFish(fish) {
    const sp = getSpeciesById(fish.speciesId);
    const type = getFishType(sp);
    const base = getMovesForType(type.id).map(m => ({ ...m }));
    const custom = fish.customMoves || {};
    for (let slot = 0; slot < 4; slot++) {
      const discId = custom[slot];
      if (discId) {
        const disc = getMoveDiscById(discId);
        if (disc) {
          base[slot] = {
            id: disc.id,
            name: disc.name,
            type: disc.type,
            power: disc.power,
            kind: disc.kind,
            desc: disc.desc,
            discCat: disc.cat
          };
        }
      }
    }
    return base;
  }

  // Live Battle Session State & Sub-Tab State
  let session = null;
  let battleSubTab = 'arena'; // 'arena' | 'discs'
  let discFilter = 'ALL';     // 'ALL' | 'TM' | 'HM' | 'TR'
  let selectedFishUid = '';

  function makeUnit(fish, stateForBuffs) {
    if (!fish.level) fish.level = 1;
    if (!fish.xp) fish.xp = 0;
    const st = computeStats(fish, stateForBuffs);
    return {
      fish,
      hp: st.maxHp,
      maxHp: st.maxHp,
      atkMult: 1.0,
      defMult: 1.0,
      ultCd: 0,
      status: null, // null | 'poison' | 'paralyze' | 'burn'
      chilled: false,
      mega: false
    };
  }

  function startBattle(mode, ctxApi) {
    const tank = ctxApi.state.tank;
    if (!tank || tank.length === 0) return;

    const party = tank.map(f => makeUnit(f, ctxApi.state));
    const avgLvl = Math.max(1, Math.round(party.reduce((a, p) => a + (p.fish.level || 1), 0) / party.length));
    const maxZoneIdx = ctxApi.state.upgrades.winch || 0;
    const pool = SPECIES.filter(s => ZONES.findIndex(z => z.id === s.zone) <= maxZoneIdx);

    let rivalName = null;
    const enemyParty = [];

    if (mode === 'rival') {
      const sailor = SAILORS[Math.floor(Math.random() * SAILORS.length)];
      rivalName = `${sailor.avatar} ${sailor.name}`;
      const strongPool = pool.filter(s => s.rarity !== 'trash');
      const teamSize = Math.min(3, Math.max(2, Math.min(party.length, 2 + (ctxApi.state.battleStreak >= 3 ? 1 : 0))));
      for (let i = 0; i < teamSize; i++) {
        const sp = strongPool[Math.floor(Math.random() * strongPool.length)] || pool[0];
        const f = ctxApi.createFishInstance(sp.id, { shiny: Math.random() < 0.16 });
        f.level = Math.max(1, avgLvl + (i === teamSize - 1 ? 1 : 0));
        enemyParty.push(makeUnit(f, null));
      }
    } else {
      const sp = pool[Math.floor(Math.random() * pool.length)];
      const f = ctxApi.createFishInstance(sp.id, { shiny: Math.random() < 0.08 });
      f.level = Math.max(1, avgLvl);
      enemyParty.push(makeUnit(f, null));
    }

    const firstEnemySp = getSpeciesById(enemyParty[0].fish.speciesId);

    session = {
      mode,
      rivalName,
      party,
      activeIdx: 0,
      enemyParty,
      enemyIdx: 0,
      cmdMenu: 'fight', // 'fight' | 'bag' | 'party'
      surge: 25,        // Digimon-style Evolution Surge Gauge (0-100%)
      freeTreats: 2,    // 2 free Fish Treats per battle
      log: mode === 'rival'
        ? `${rivalName} sent out ${firstEnemySp.name} (Lv.${enemyParty[0].fish.level})! (${enemyParty.length}-Fish Duel)`
        : `A wild ${firstEnemySp.name} (Lv.${enemyParty[0].fish.level}) appeared!`,
      busy: false,
      result: null,     // null | 'win' | 'lose' | 'caught'
      anim: { player: '', enemy: '', shake: false },
      pop: { player: null, enemy: null }, // { text, color }
      recruited: false
    };
  }

  function currentEnemy() {
    return session ? session.enemyParty[session.enemyIdx] : null;
  }

  function hpColor(pct) {
    if (pct > 0.5) return '#5ee39a';
    if (pct > 0.22) return '#ffd166';
    return '#ff5c77';
  }

  function getCatchChance(eUnit, golden = false) {
    const sp = getSpeciesById(eUnit.fish.speciesId);
    const rar = RARITIES[sp ? sp.rarity : 'common'] || RARITIES.common;
    const hpRatio = eUnit.hp / Math.max(1, eUnit.maxHp);
    const base = (0.28 + (1 - hpRatio) * 0.62) - rar.rank * 0.05;
    const statusBonus = eUnit.status ? 0.12 : 0;
    const mult = golden ? 1.75 : 1.0;
    return Math.max(0.12, Math.min(0.96, (base + statusBonus) * mult));
  }

  function calcDamage(attackerUnit, defenderUnit, move, attackerState = null, defenderState = null) {
    const aSt = computeStats(attackerUnit.fish, attackerState);
    const dSt = computeStats(defenderUnit.fish, defenderState);
    const aMut = aSt.mut ? aSt.mut.id : null;
    const dMut = dSt.mut ? dSt.mut.id : null;
    const notes = [];

    if (dMut === 'spectral' && Math.random() < 0.18) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Phased through!'], reflect: 0, drain: 0, applyStatus: null };
    }
    if (dMut === 'miniature' && Math.random() < 0.18) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Nimble dodge!'], reflect: 0, drain: 0, applyStatus: null };
    }
    if (dMut === 'biolume' && Math.random() < 0.15) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Dazzled & missed!'], reflect: 0, drain: 0, applyStatus: null };
    }

    const eff = getTypeMultiplier(move.type, dSt.type.id);
    const critChance = (attackerState && hasSkill(attackerState, 'sharp_fins') ? 0.12 : 0.05) + (attackerUnit.mega ? 0.10 : 0);
    const crit = Math.random() < critChance;
    const variance = 0.88 + Math.random() * 0.24;

    let movePower = move.power;
    if (aMut === 'volcanic' && move.kind === 'ult') { movePower *= 1.25; notes.push('🔥 Scorch!'); }
    if (aMut === 'prismatic' && move.type !== 'junk') { movePower *= 1.20; }
    if (aMut === 'voltaic' && Math.random() < 0.20) { movePower *= 1.35; notes.push('⚡ Shock!'); }

    const burnPenalty = attackerUnit.status === 'burn' ? 0.85 : 1.0;
    let raw = (aSt.atk * attackerUnit.atkMult * burnPenalty * movePower * eff * (crit ? 1.5 : 1)) - (dSt.def * defenderUnit.defMult * 0.38);
    if (attackerUnit.chilled) {
      raw *= 0.82;
      attackerUnit.chilled = false;
      notes.push('❄️ Chilled');
    }
    if (dMut === 'armored') raw *= 0.85;

    let dmg = Math.max(4, Math.round(raw * variance));

    if (aMut === 'venomous') {
      const poison = Math.max(2, Math.round(defenderUnit.maxHp * 0.08));
      dmg += poison;
      notes.push(`☠️ +${poison}`);
    }
    if (aMut === 'frostbitten') defenderUnit.chilled = true;

    // Classic Pokémon status infliction chance on elemental/ult hits
    let applyStatus = null;
    if (!defenderUnit.status && move.type !== 'junk' && Math.random() < 0.22) {
      if (move.type === 'lume') applyStatus = 'paralyze';
      else if (move.type === 'abyss') applyStatus = 'poison';
      else if (move.type === 'astral') applyStatus = 'burn';
    }

    const drain = aMut === 'vampiric' ? Math.max(2, Math.round(dmg * 0.25))
                : aMut === 'abyssal_mut' ? Math.max(2, Math.round(dmg * 0.20)) : 0;
    const reflect = dMut === 'crystalline' ? Math.max(2, Math.round(dmg * 0.15)) : 0;

    return { dmg, eff, crit, notes, reflect, drain, applyStatus };
  }

  function applyEndOfTurnTick(unit) {
    if (unit.hp <= 0) return '';
    let note = '';
    if (unit.status === 'poison') {
      const tick = Math.max(2, Math.round(unit.maxHp * 0.08));
      unit.hp = Math.max(0, unit.hp - tick);
      note = ` (☠️ -${tick})`;
    } else if (unit.status === 'burn') {
      const tick = Math.max(2, Math.round(unit.maxHp * 0.06));
      unit.hp = Math.max(0, unit.hp - tick);
      note = ` (🔥 -${tick})`;
    }
    if (unit.fish.mutation === 'celestial_mut' && unit.hp > 0 && unit.hp < unit.maxHp) {
      unit.hp = Math.min(unit.maxHp, unit.hp + Math.max(2, Math.round(unit.maxHp * 0.10)));
    }
    return note;
  }

  function triggerMegaSurge(ctxApi, rerender) {
    if (!session || session.busy || session.result || session.surge < 100) return;
    const pUnit = session.party[session.activeIdx];
    if (pUnit.mega) return;
    const pSp = getSpeciesById(pUnit.fish.speciesId);

    session.surge = 0;
    pUnit.mega = true;
    pUnit.atkMult = Math.min(2.2, pUnit.atkMult + 0.40);
    pUnit.defMult = Math.min(2.0, pUnit.defMult + 0.35);
    const heal = Math.round(pUnit.maxHp * 0.30);
    pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + heal);
    pUnit.status = null;
    pUnit.ultCd = 0;

    session.anim.shake = true;
    session.pop.player = { text: '⚡ MEGA-SURGE!', color: '#ffe57f' };
    session.log = `⚡ DIGI-SURGE! ${pSp.name} evolved into MEGA ${pSp.name.toUpperCase()}! (+${heal} HP, +40% ATK/DEF!)`;
    AUDIO.playVictory();
    rerender();
    setTimeout(() => {
      if (!session) return;
      session.anim.shake = false;
      session.pop.player = null;
      rerender();
    }, 650);
  }

  function useBagItem(itemId, ctxApi, rerender) {
    if (!session || session.busy || session.result) return;
    const pUnit = session.party[session.activeIdx];
    const eUnit = currentEnemy();
    const pSp = getSpeciesById(pUnit.fish.speciesId);
    const eSp = getSpeciesById(eUnit.fish.speciesId);

    if (itemId === 'treat') {
      const cost = session.freeTreats > 0 ? 0 : 20;
      if (ctxApi.state.coins < cost) return;
      if (session.freeTreats > 0) session.freeTreats--;
      else ctxApi.state.coins -= cost;

      session.busy = true;
      session.cmdMenu = 'fight';
      const heal = Math.max(10, Math.round(pUnit.maxHp * 0.45));
      pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + heal);
      pUnit.status = null;
      session.pop.player = { text: `+${heal} HP`, color: '#5ee39a' };
      session.log = `Fed ${pSp.name} a 🐟 Fish Treat! (+${heal} HP & cured status!)`;
      AUDIO.playHeal();
      ctxApi.updateHudNumbers();
      rerender();
      setTimeout(() => {
        if (!session) return;
        session.pop.player = null;
        enemyTurn(ctxApi, rerender);
      }, 550);
      return;
    }

    if (itemId === 'tonic') {
      if (ctxApi.state.coins < 35) return;
      ctxApi.state.coins -= 35;
      session.busy = true;
      session.cmdMenu = 'fight';
      session.surge = Math.min(100, session.surge + 55);
      pUnit.ultCd = 0;
      session.pop.player = { text: '+55% SURGE', color: '#ff70e0' };
      session.log = `Used 🧪 Surge Tonic! Digi-Surge charged to ${session.surge}% & Ult ready!`;
      AUDIO.playUpgrade();
      ctxApi.updateHudNumbers();
      rerender();
      setTimeout(() => {
        if (!session) return;
        session.pop.player = null;
        enemyTurn(ctxApi, rerender);
      }, 550);
      return;
    }

    if (itemId === 'net' || itemId === 'goldnet') {
      if (session.mode !== 'wild') return;
      const cost = itemId === 'goldnet' ? 80 : 25;
      if (ctxApi.state.coins < cost) return;
      ctxApi.state.coins -= cost;
      session.busy = true;
      session.cmdMenu = 'fight';
      const chance = getCatchChance(eUnit, itemId === 'goldnet');
      const caught = Math.random() < chance;
      session.anim.enemy = 'hit-flash';
      session.log = `Threw a ${itemId === 'goldnet' ? '🌟 Golden Net' : '🕸️ Net Ball'} at Wild ${eSp.name}...`;
      AUDIO.playPlop();
      ctxApi.updateHudNumbers();
      rerender();

      setTimeout(() => {
        if (!session) return;
        session.anim.enemy = '';
        if (caught) {
          session.result = 'caught';
          session.recruited = true;
          session.pop.enemy = { text: 'GOTCHA!', color: '#ffe57f' };
          if (hasSkill(ctxApi.state, 'champ_bounty')) eUnit.fish.level = (eUnit.fish.level || 1) + 1;
          ctxApi.state.bucket.unshift(eUnit.fish);
          ctxApi.recordDiscovery(eUnit.fish);
          ctxApi.state.battleWins = (ctxApi.state.battleWins || 0) + 1;
          ctxApi.state.battleStreak = (ctxApi.state.battleStreak || 0) + 1;
          AUDIO.playVictory();
          session.log = `🎉 GOTCHA! Wild ${eSp.name} was caught and added to your Bucket!`;
          ctxApi.updateHudNumbers();
          ctxApi.saveState();
          session.busy = false;
          rerender();
        } else {
          session.pop.enemy = { text: 'Broke free!', color: '#ff7b7b' };
          session.log = `Oh no! Wild ${eSp.name} broke free from the net!`;
          rerender();
          setTimeout(() => {
            if (!session) return;
            session.pop.enemy = null;
            enemyTurn(ctxApi, rerender);
          }, 520);
        }
      }, 600);
    }
  }

  function executePlayerMove(move, ctxApi, rerender) {
    if (!session || session.busy || session.result) return;
    const pUnit = session.party[session.activeIdx];
    const eUnit = currentEnemy();
    const pSp = getSpeciesById(pUnit.fish.speciesId);

    session.busy = true;
    session.cmdMenu = 'fight';

    // Paralyze check
    if (pUnit.status === 'paralyze' && Math.random() < 0.25) {
      session.pop.player = { text: '⚡ Paralyzed!', color: '#fff066' };
      session.log = `${pSp.name} is paralyzed and couldn't move!`;
      rerender();
      setTimeout(() => {
        if (!session) return;
        session.pop.player = null;
        enemyTurn(ctxApi, rerender);
      }, 520);
      return;
    }

    if (pUnit.ultCd > 0) pUnit.ultCd--;
    if (move.kind === 'ult') pUnit.ultCd = (pUnit.fish.mutation === 'chrono') ? 1 : 2;

    if (move.kind === 'heal') {
      const healAmt = Math.max(6, Math.round(pUnit.maxHp * move.power));
      pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + healAmt);
      pUnit.atkMult = Math.min(2.0, pUnit.atkMult + 0.2);
      session.surge = Math.min(100, session.surge + 18);
      session.pop.player = { text: `+${healAmt} HP`, color: '#5ee39a' };
      session.log = `${pUnit.mega ? 'MEGA ' : ''}${pSp.name} used ${move.name}! (+${healAmt} HP & ATK up!)`;
      AUDIO.playHeal();
    } else {
      const { dmg, eff, crit, notes, reflect, drain, applyStatus } = calcDamage(pUnit, eUnit, move, ctxApi.state, null);
      eUnit.hp = Math.max(0, eUnit.hp - dmg);
      if (drain > 0) pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + drain);
      if (reflect > 0) pUnit.hp = Math.max(1, pUnit.hp - reflect);
      if (applyStatus && eUnit.hp > 0) eUnit.status = applyStatus;
      session.surge = Math.min(100, session.surge + (eff > 1.1 ? 30 : 22));

      session.anim.player = 'lunge-right';
      session.anim.enemy = dmg > 0 ? 'hit-flash' : '';
      session.anim.shake = crit || eff > 1.1 || move.kind === 'ult';
      session.pop.enemy = dmg > 0
        ? { text: `-${dmg}${crit ? '!' : ''}`, color: crit ? '#ffe57f' : eff > 1.1 ? '#5ee39a' : '#ff7b7b' }
        : { text: 'MISS!', color: '#9fb8cc' };

      const extraNotes = [
        crit ? 'CRITICAL!' : '',
        eff > 1.1 ? 'Super effective!' : eff < 0.9 ? 'Resisted...' : '',
        applyStatus ? `Inflicted ${STATUS_META[applyStatus].label}!` : '',
        ...notes,
        drain > 0 ? `+${drain} HP` : '',
        reflect > 0 ? `Reflect -${reflect}` : ''
      ].filter(Boolean).join(' ');

      session.log = `${pUnit.mega ? 'MEGA ' : ''}${pSp.name} used ${move.name}!${dmg > 0 ? ` (-${dmg} HP)` : ''}${extraNotes ? ' ' + extraNotes : ''}`;
      AUDIO.playHit(eff > 1.1 || crit);
    }

    const tickNote = applyEndOfTurnTick(pUnit);
    if (tickNote) session.log += tickNote;
    rerender();

    setTimeout(() => {
      if (!session) return;
      session.anim.player = '';
      session.anim.enemy = '';
      session.anim.shake = false;
      session.pop.player = null;
      session.pop.enemy = null;

      if (eUnit.hp <= 0) {
        // Check if Rival has another fish on their team!
        if (session.enemyIdx + 1 < session.enemyParty.length) {
          session.enemyIdx++;
          const nextE = currentEnemy();
          const nextSp = getSpeciesById(nextE.fish.speciesId);
          session.log = `${session.rivalName} sent out ${nextSp.name} (Lv.${nextE.fish.level})!`;
          AUDIO.playPlop();
          session.busy = false;
          rerender();
          return;
        }
        handleVictory(ctxApi);
        session.busy = false;
        rerender();
        return;
      }

      enemyTurn(ctxApi, rerender);
    }, 560);
  }

  function enemyTurn(ctxApi, rerender) {
    if (!session) return;
    const pUnit = session.party[session.activeIdx];
    const eUnit = currentEnemy();
    const eSp = getSpeciesById(eUnit.fish.speciesId);
    const eType = getFishType(eSp);
    const moves = getMovesForType(eType.id);

    if (eUnit.status === 'paralyze' && Math.random() < 0.25) {
      session.pop.enemy = { text: '⚡ Paralyzed!', color: '#fff066' };
      session.log = `Foe ${eSp.name} is paralyzed and couldn't move!`;
      rerender();
      setTimeout(() => {
        if (!session) return;
        session.pop.enemy = null;
        session.busy = false;
        rerender();
      }, 480);
      return;
    }

    let move;
    if (eUnit.hp < eUnit.maxHp * 0.35 && Math.random() < 0.32) {
      move = moves[2];
    } else if (eUnit.ultCd === 0 && Math.random() < 0.28) {
      move = moves[3];
      eUnit.ultCd = 2;
    } else {
      move = Math.random() < 0.6 ? moves[1] : moves[0];
    }
    if (eUnit.ultCd > 0 && move.kind !== 'ult') eUnit.ultCd--;

    if (move.kind === 'heal') {
      const healAmt = Math.max(5, Math.round(eUnit.maxHp * move.power * 0.85));
      eUnit.hp = Math.min(eUnit.maxHp, eUnit.hp + healAmt);
      session.pop.enemy = { text: `+${healAmt} HP`, color: '#5ee39a' };
      session.log = `Foe ${eSp.name} used ${move.name}! (+${healAmt} HP)`;
      AUDIO.playHeal();
    } else {
      const { dmg, eff, notes, reflect, drain, applyStatus } = calcDamage(eUnit, pUnit, move, null, ctxApi.state);
      pUnit.hp = Math.max(0, pUnit.hp - dmg);
      if (drain > 0) eUnit.hp = Math.min(eUnit.maxHp, eUnit.hp + drain);
      if (reflect > 0) eUnit.hp = Math.max(0, eUnit.hp - reflect);
      if (applyStatus && pUnit.hp > 0) pUnit.status = applyStatus;
      session.surge = Math.min(100, session.surge + 18);

      session.anim.enemy = 'lunge-left';
      session.anim.player = dmg > 0 ? 'hit-flash' : '';
      session.pop.player = dmg > 0
        ? { text: `-${dmg}`, color: '#ff5c77' }
        : { text: 'DODGE!', color: '#80ffe8' };

      const extraNotes = [
        eff > 1.1 ? 'Super effective!' : eff < 0.9 ? 'Resisted!' : '',
        applyStatus ? `Inflicted ${STATUS_META[applyStatus].label}!` : '',
        ...notes,
        reflect > 0 ? `Reflected -${reflect}!` : ''
      ].filter(Boolean).join(' ');
      session.log = `Foe ${eSp.name} used ${move.name}!${dmg > 0 ? ` (-${dmg} HP)` : ''}${extraNotes ? ' ' + extraNotes : ''}`;
      AUDIO.playHit(eff > 1.1);
    }

    const eTick = applyEndOfTurnTick(eUnit);
    if (eTick) session.log += eTick;
    rerender();

    setTimeout(() => {
      if (!session) return;
      session.anim.enemy = '';
      session.anim.player = '';
      session.pop.player = null;
      session.pop.enemy = null;

      if (eUnit.hp <= 0) {
        if (session.enemyIdx + 1 < session.enemyParty.length) {
          session.enemyIdx++;
          const nextE = currentEnemy();
          session.log = `${session.rivalName} sent out ${getSpeciesById(nextE.fish.speciesId).name}!`;
          session.busy = false;
          rerender();
          return;
        }
        handleVictory(ctxApi);
        session.busy = false;
        rerender();
        return;
      }

      if (pUnit.hp <= 0) {
        const nextAlive = session.party.findIndex(u => u.hp > 0);
        if (nextAlive >= 0) {
          session.activeIdx = nextAlive;
          const nextSp = getSpeciesById(session.party[nextAlive].fish.speciesId);
          session.log = `Your fish fainted! Go, ${nextSp.name}!`;
        } else {
          session.result = 'lose';
          ctxApi.state.battleStreak = 0;
          session.log = `All aquarium fish are tired! Rest up and try again!`;
          ctxApi.saveState();
        }
      }
      session.busy = false;
      rerender();
    }, 560);
  }

  function handleVictory(ctxApi) {
    session.result = 'win';
    const eUnit = currentEnemy();
    const eSp = getSpeciesById(eUnit.fish.speciesId);
    const eRar = RARITIES[eSp.rarity] || RARITIES.common;

    const dojoLvl = (ctxApi.state.upgrades && ctxApi.state.upgrades.dojo) || 0;
    const bountyMult = hasSkill(ctxApi.state, 'champ_bounty') ? 1.5 : 1.0;
    const activeUnit = session.party[session.activeIdx];
    const gildedMult = (activeUnit && activeUnit.fish.mutation === 'gilded') ? 1.3 : 1.0;
    const rivalMult = session.mode === 'rival' ? (1.6 + session.enemyParty.length * 0.4) : 1.0;

    const coinReward = Math.round((20 + eSp.baseValue * 0.65) * rivalMult * (1 + dojoLvl * 0.15) * bountyMult * gildedMult);
    const xpReward = Math.round((18 + eRar.rank * 12) * (session.mode === 'rival' ? 1.8 : 1.0) * (1 + dojoLvl * 0.20));

    ctxApi.state.coins += coinReward;
    ctxApi.state.battleWins = (ctxApi.state.battleWins || 0) + 1;
    ctxApi.state.battleStreak = (ctxApi.state.battleStreak || 0) + 1;

    const benchRatio = hasSkill(ctxApi.state, 'mentor_xp') ? 1.0 : 0.4;
    let leveledUpName = null;
    session.party.forEach((u, idx) => {
      const uMut = getMutationById(u.fish.mutation);
      const gain = Math.round((idx === session.activeIdx ? xpReward : Math.max(4, Math.floor(xpReward * benchRatio))) * (uMut ? uMut.xpMult : 1));
      u.fish.xp = (u.fish.xp || 0) + gain;
      let need = xpForNextLevel(u.fish.level || 1);
      while (u.fish.xp >= need) {
        u.fish.xp -= need;
        u.fish.level = (u.fish.level || 1) + 1;
        need = xpForNextLevel(u.fish.level);
        if (idx === session.activeIdx) leveledUpName = getSpeciesById(u.fish.speciesId).name;
      }
    });

    AUDIO.playVictory();
    session.log = `🏆 Victory! Won 🐚 ${coinReward} & +${xpReward} XP!${leveledUpName ? ` 🎉 ${leveledUpName} leveled up!` : ''}`;
    ctxApi.updateHudNumbers();
    ctxApi.saveState();
  }

  function renderBattlePanel(titleEl, actionsEl, bodyEl, ctxApi, rerender) {
    const wins = ctxApi.state.battleWins || 0;
    const streak = ctxApi.state.battleStreak || 0;
    titleEl.textContent = `⚔️ Aquarium Battle Arena`;

    if (session) {
      const fleeBtn = document.createElement('button');
      fleeBtn.className = 'btn';
      fleeBtn.textContent = session.result ? 'Back to Lobby' : '🏃 Run';
      fleeBtn.onclick = () => { session = null; rerender(); };
      actionsEl.appendChild(fleeBtn);
    }

    if (ctxApi.state.tank.length === 0) {
      bodyEl.innerHTML = `<div class="empty-state">Your Aquarium has no fish yet!<br/>Move at least one fish from your <strong>🪣 Bucket</strong> into your <strong>🐠 Tank</strong> to enter the Battle Arena.</div>`;
      return;
    }

    // Sub-Tab Switcher when in Lobby: Arena | Teach TMs/HMs/TRs
    if (!session) {
      const subTabs = document.createElement('div');
      subTabs.className = 'btn-row';
      subTabs.style.marginBottom = '2px';

      const aBtn = document.createElement('button');
      aBtn.className = battleSubTab === 'arena' ? 'primary-btn' : 'btn';
      aBtn.style.flex = '1';
      aBtn.textContent = '⚔️ Battle Arena';
      aBtn.onclick = () => { battleSubTab = 'arena'; rerender(); };

      const dBtn = document.createElement('button');
      dBtn.className = battleSubTab === 'discs' ? 'primary-btn' : 'btn';
      dBtn.style.flex = '1';
      dBtn.textContent = `💿 TMs / HMs / TRs`;
      dBtn.onclick = () => { battleSubTab = 'discs'; rerender(); };

      subTabs.appendChild(aBtn);
      subTabs.appendChild(dBtn);
      bodyEl.appendChild(subTabs);

      if (battleSubTab === 'discs') {
        renderDiscShop(bodyEl, ctxApi, rerender);
        return;
      }

      // Lobby View
      const summary = document.createElement('div');
      summary.className = 'card card-col';
      summary.innerHTML = `
        <div class="card-title">RPG Fish Battle Arena <span class="badge">Wins: ${wins} · Streak: ${streak}🔥</span></div>
        <div class="card-sub">
          💧 Tide &gt; 🌑 Abyss &gt; ✨ Astral &gt; ⚡ Lume &gt; 💧 Tide · 🔩 Junk is neutral.<br/>
          Charge your <strong>⚡ Digi-Surge</strong> to Mega-Evolve mid-battle, throw <strong>🕸️ Net Balls</strong> in <strong>🎒 Bag</strong> to catch Wild fish, or challenge multi-fish Rival Sailors!
        </div>
        <div class="btn-row" style="margin-top:4px;">
          <button id="btn-wild-battle" class="primary-btn">🌊 Wild Encounter</button>
          <button id="btn-rival-battle" class="btn" style="border-color:var(--accent-warm); color:var(--accent-warm);">⚓ Rival Sailor Duel</button>
        </div>
      `;
      summary.querySelector('#btn-wild-battle').onclick = () => { startBattle('wild', ctxApi); rerender(); };
      summary.querySelector('#btn-rival-battle').onclick = () => { startBattle('rival', ctxApi); rerender(); };
      bodyEl.appendChild(summary);

      const lbl = document.createElement('div');
      lbl.className = 'section-label';
      lbl.textContent = `Your Aquarium Squad (${ctxApi.state.tank.length} Fish)`;
      bodyEl.appendChild(lbl);

      ctxApi.state.tank.forEach((f) => {
        const st = computeStats(f, ctxApi.state);
        const need = xpForNextLevel(st.lvl);
        const card = document.createElement('div');
        card.className = 'card';
        card.style.borderLeft = `3px solid ${st.rar.color}`;
        card.innerHTML = `
          <div class="card-sprite"><img src="${SPRITES.getFishDataUrl(st.sp.id, f.shiny)}" /></div>
          <div class="card-info">
            <div class="card-title">
              ${ctxApi.tierBadgeHtml(st.sp.rarity)}
              ${st.mut ? `<span class="mut-badge" style="color:${st.mut.color}; border-color:${st.mut.color}" title="${st.mut.desc}">🧬 ${st.mut.name}</span>` : ''}
              <span style="color:${f.shiny ? '#ffe57f' : st.rar.color}">${f.shiny ? '✨ ' : ''}${st.sp.name}</span>
              <span class="badge">Lv.${st.lvl}</span>
            </div>
            <div class="card-sub">
              <span style="color:${st.type.color}">${st.type.label}</span> · HP ${st.maxHp} · ATK ${st.atk} · DEF ${st.def} · XP ${f.xp || 0}/${need}
            </div>
          </div>
        `;
        bodyEl.appendChild(card);
      });
      return;
    }

    // ---- Active Pokémon / Digimon RPG Battle Stage ----
    const pUnit = session.party[session.activeIdx];
    const eUnit = currentEnemy();
    const pSt = computeStats(pUnit.fish, ctxApi.state);
    const eSt = computeStats(eUnit.fish, null);
    const pPct = Math.max(0, pUnit.hp / pUnit.maxHp);
    const ePct = Math.max(0, eUnit.hp / eUnit.maxHp);
    const xpPct = Math.min(100, Math.round(((pUnit.fish.xp || 0) / xpForNextLevel(pSt.lvl)) * 100));

    const enemyDotsHtml = session.enemyParty.length > 1
      ? `<span class="team-dots">${session.enemyParty.map(u => `<span class="team-dot${u.hp <= 0 ? ' fainted' : ''}"></span>`).join('')}</span>`
      : '';
    const playerDotsHtml = session.party.length > 1
      ? `<span class="team-dots">${session.party.map(u => `<span class="team-dot${u.hp <= 0 ? ' fainted' : ''}"></span>`).join('')}</span>`
      : '';

    const statusBadge = (stId) => {
      if (!stId || !STATUS_META[stId]) return '';
      const m = STATUS_META[stId];
      return `<span class="status-pill" style="color:${m.color}; background:${m.bg}">${m.label}</span>`;
    };

    const stage = document.createElement('div');
    stage.className = 'battle-stage' + (session.anim.shake ? ' shake' : '');
    stage.innerHTML = `
      <!-- Enemy Row -->
      <div class="battle-row enemy-row">
        <div class="battle-hud-box">
          <div class="battle-name-line">
            <span style="color:${eUnit.fish.shiny ? '#ffe57f' : eSt.rar.color}">
              ${session.rivalName ? `${session.rivalName}'s ` : 'Wild '}${eUnit.fish.shiny ? '✨ ' : ''}${eSt.sp.name}${enemyDotsHtml}
            </span>
            <span>Lv.${eSt.lvl}</span>
          </div>
          <div class="battle-meta-line">
            ${ctxApi.tierBadgeHtml(eSt.sp.rarity)}
            ${eSt.mut ? `<span class="mut-badge" style="color:${eSt.mut.color}; border-color:${eSt.mut.color}">🧬 ${eSt.mut.name}</span>` : ''}
            <span class="type-pill" style="color:${eSt.type.color}">${eSt.type.label}</span>
            ${statusBadge(eUnit.status)}
            <span style="margin-left:auto">${eUnit.hp}/${eUnit.maxHp} HP</span>
          </div>
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${Math.round(ePct * 100)}%; background:${hpColor(ePct)};"></div>
          </div>
        </div>
        <div class="battle-sprite-pad enemy ${session.anim.enemy}">
          ${session.pop.enemy ? `<div class="float-dmg" style="color:${session.pop.enemy.color}">${session.pop.enemy.text}</div>` : ''}
          <img src="${SPRITES.getFishDataUrl(eSt.sp.id, eUnit.fish.shiny)}" alt="" />
        </div>
      </div>

      <!-- Player Row -->
      <div class="battle-row player-row">
        <div class="battle-hud-box">
          <div class="battle-name-line">
            <span style="color:${pUnit.mega ? '#ffe57f' : (pUnit.fish.shiny ? '#ffe57f' : pSt.rar.color)}">
              ${pUnit.mega ? '⚡MEGA ' : ''}${pUnit.fish.shiny ? '✨ ' : ''}${pSt.sp.name}${pUnit.fish.trophy ? ' ★' : ''}${playerDotsHtml}
            </span>
            <span>Lv.${pSt.lvl}</span>
          </div>
          <div class="battle-meta-line">
            ${ctxApi.tierBadgeHtml(pSt.sp.rarity)}
            ${pSt.mut ? `<span class="mut-badge" style="color:${pSt.mut.color}; border-color:${pSt.mut.color}">🧬 ${pSt.mut.name}</span>` : ''}
            <span class="type-pill" style="color:${pSt.type.color}">${pSt.type.label}</span>
            ${statusBadge(pUnit.status)}
            <span style="margin-left:auto">${pUnit.hp}/${pUnit.maxHp} HP</span>
          </div>
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${Math.round(pPct * 100)}%; background:${hpColor(pPct)};"></div>
          </div>
          <div class="xp-bar-wrap" title="XP: ${pUnit.fish.xp || 0}/${xpForNextLevel(pSt.lvl)}">
            <div class="xp-bar-fill" style="width:${xpPct}%;"></div>
          </div>
          <div class="surge-bar-wrap" title="Digi-Surge Gauge: ${session.surge}%">
            <div class="surge-bar-fill" style="width:${session.surge}%;"></div>
          </div>
        </div>
        <div class="battle-sprite-pad player ${pUnit.mega ? 'mega-evolved' : ''} ${session.anim.player}">
          ${session.pop.player ? `<div class="float-dmg" style="color:${session.pop.player.color}">${session.pop.player.text}</div>` : ''}
          <img src="${SPRITES.getFishDataUrl(pSt.sp.id, pUnit.fish.shiny)}" alt="" />
        </div>
      </div>

      <div class="battle-log">${session.log}</div>
    `;
    bodyEl.appendChild(stage);

    // Post-Battle Controls
    if (session.result) {
      const postRow = document.createElement('div');
      postRow.className = 'btn-row';

      if (session.result === 'win' && session.mode === 'wild' && !session.recruited) {
        const recBtn = document.createElement('button');
        recBtn.className = 'primary-btn';
        recBtn.textContent = `🕸️ Recruit ${eSt.sp.name} to Bucket`;
        recBtn.onclick = () => {
          if (hasSkill(ctxApi.state, 'champ_bounty')) eUnit.fish.level = (eUnit.fish.level || 1) + 1;
          ctxApi.state.bucket.unshift(eUnit.fish);
          ctxApi.recordDiscovery(eUnit.fish);
          session.recruited = true;
          AUDIO.playCatch(eSt.sp.rarity, eUnit.fish.shiny);
          ctxApi.updateHudNumbers();
          ctxApi.saveState();
          rerender();
        };
        postRow.appendChild(recBtn);
      }

      const againBtn = document.createElement('button');
      againBtn.className = 'primary-btn';
      againBtn.textContent = '⚔️ Battle Again';
      againBtn.onclick = () => { startBattle(session.mode, ctxApi); rerender(); };
      postRow.appendChild(againBtn);

      const lobbyBtn = document.createElement('button');
      lobbyBtn.className = 'btn';
      lobbyBtn.textContent = 'Lobby';
      lobbyBtn.onclick = () => { session = null; rerender(); };
      postRow.appendChild(lobbyBtn);

      bodyEl.appendChild(postRow);
      return;
    }

    // ---- 4-Command RPG Bar: FIGHT | BAG | PARTY | DIGI-SURGE ----
    const cmdBar = document.createElement('div');
    cmdBar.className = 'rpg-cmd-bar';
    const surgeReady = session.surge >= 100 && !pUnit.mega;

    const makeCmd = (id, label, extraCls = '', disabled = false, onClick = null) => {
      const b = document.createElement('button');
      b.className = 'rpg-cmd-btn' + (session.cmdMenu === id ? ' active' : '') + (extraCls ? ' ' + extraCls : '');
      b.disabled = session.busy || disabled;
      b.textContent = label;
      b.onclick = onClick || (() => { session.cmdMenu = id; rerender(); });
      return b;
    };

    cmdBar.appendChild(makeCmd('fight', '⚔️ Fight'));
    cmdBar.appendChild(makeCmd('bag', '🎒 Bag'));
    cmdBar.appendChild(makeCmd('party', `🐠 Party (${session.party.filter(u => u.hp > 0).length})`));
    cmdBar.appendChild(makeCmd(
      'surge',
      pUnit.mega ? '⚡ MEGA ✓' : surgeReady ? '⚡ SURGE!' : `⚡ ${session.surge}%`,
      surgeReady ? 'surge-ready' : '',
      !surgeReady,
      () => triggerMegaSurge(ctxApi, rerender)
    ));
    bodyEl.appendChild(cmdBar);

    // ---- Command Sub-Menu ----
    if (session.cmdMenu === 'fight') {
      const moves = getMovesForFish(pUnit.fish);
      const grid = document.createElement('div');
      grid.className = 'moves-grid';

      moves.forEach(m => {
        const onCd = m.kind === 'ult' && pUnit.ultCd > 0;
        const mType = TYPES[m.type] || TYPES.junk;
        const eff = m.kind === 'heal' ? 1 : getTypeMultiplier(m.type, eSt.type.id);
        const effTag = eff > 1.1 ? ' <span style="color:#5ee39a">1.5×▲</span>' : eff < 0.9 ? ' <span style="color:#ff7b7b">▼</span>' : '';
        const btn = document.createElement('button');
        btn.className = 'move-btn';
        btn.disabled = session.busy || onCd;
        btn.style.borderLeft = `3px solid ${mType.color}`;
        btn.innerHTML = `
          <div class="move-name">
            <span>${m.name}${effTag}</span>
            <span style="font-size:10px; color:${mType.color}">${onCd ? `CD ${pUnit.ultCd}` : mType.label.split(' ')[0]}</span>
          </div>
          <div class="move-desc">${m.desc}</div>
        `;
        btn.onclick = () => executePlayerMove(m, ctxApi, rerender);
        grid.appendChild(btn);
      });
      bodyEl.appendChild(grid);
    } else if (session.cmdMenu === 'bag') {
      const bagGrid = document.createElement('div');
      bagGrid.className = 'moves-grid';
      const treatCost = session.freeTreats > 0 ? `Free (${session.freeTreats})` : '🐚 20';
      const netPct = Math.round(getCatchChance(eUnit, false) * 100);
      const goldPct = Math.round(getCatchChance(eUnit, true) * 100);

      const items = [
        { id: 'treat',   name: '🐟 Fish Treat',  costLabel: treatCost, can: session.freeTreats > 0 || ctxApi.state.coins >= 20, desc: 'Heal 45% HP & cure status.' },
        { id: 'tonic',   name: '🧪 Surge Tonic', costLabel: '🐚 35',    can: ctxApi.state.coins >= 35, desc: '+55% Digi-Surge & reset Ult CD.' },
        { id: 'net',     name: '🕸️ Net Ball',    costLabel: '🐚 25',    can: session.mode === 'wild' && ctxApi.state.coins >= 25, desc: session.mode === 'wild' ? `Catch wild fish (~${netPct}% chance).` : 'Wild encounters only.' },
        { id: 'goldnet', name: '🌟 Golden Net',  costLabel: '🐚 80',    can: session.mode === 'wild' && ctxApi.state.coins >= 80, desc: session.mode === 'wild' ? `High catch rate (~${goldPct}% chance).` : 'Wild encounters only.' }
      ];

      for (const it of items) {
        const b = document.createElement('button');
        b.className = 'move-btn';
        b.disabled = session.busy || !it.can;
        b.innerHTML = `
          <div class="move-name">
            <span>${it.name}</span>
            <span style="font-size:10px; color:var(--accent-warm)">${it.costLabel}</span>
          </div>
          <div class="move-desc">${it.desc}</div>
        `;
        b.onclick = () => useBagItem(it.id, ctxApi, rerender);
        bagGrid.appendChild(b);
      }
      bodyEl.appendChild(bagGrid);
    } else if (session.cmdMenu === 'party') {
      const pList = document.createElement('div');
      pList.className = 'moves-grid';
      session.party.forEach((u, idx) => {
        const sp = getSpeciesById(u.fish.speciesId);
        const isAct = idx === session.activeIdx;
        const b = document.createElement('button');
        b.className = 'move-btn';
        b.disabled = session.busy || isAct || u.hp <= 0;
        b.style.borderLeft = `3px solid ${isAct ? '#5ee39a' : 'rgba(255,255,255,0.2)'}`;
        b.innerHTML = `
          <div class="move-name">
            <span>${u.mega ? '⚡' : ''}${sp.name}</span>
            <span style="font-size:10px; color:${hpColor(u.hp / u.maxHp)}">${u.hp}/${u.maxHp}</span>
          </div>
          <div class="move-desc">${isAct ? 'Currently battling' : u.hp <= 0 ? 'Fainted' : `Switch in (Lv.${u.fish.level || 1})`}</div>
        `;
        b.onclick = () => {
          session.activeIdx = idx;
          session.cmdMenu = 'fight';
          session.log = `Go, ${sp.name}!`;
          AUDIO.playPlop();
          rerender();
        };
        pList.appendChild(b);
      });
      bodyEl.appendChild(pList);
    }
  }

  // ---- Humorous Fish TM / HM / TR Shop & Move Tutor ----
  function renderDiscShop(bodyEl, ctxApi, rerender) {
    const state = ctxApi.state;
    if (!Array.isArray(state.ownedDiscs)) state.ownedDiscs = [];
    if (!state.trStock || typeof state.trStock !== 'object') state.trStock = {};

    const tank = state.tank;
    if (!tank.some(f => f.uid === selectedFishUid)) {
      selectedFishUid = tank[0] ? tank[0].uid : '';
    }
    const targetFish = tank.find(f => f.uid === selectedFishUid) || tank[0];
    const targetMoves = getMovesForFish(targetFish);
    const slotNames = ['Slot 1 · Basic', 'Slot 2 · Elem', 'Slot 3 · Buff', 'Slot 4 · Ult'];

    const fishCard = document.createElement('div');
    fishCard.className = 'card card-col';
    const fishOpts = tank.map(f => {
      const sp = getSpeciesById(f.speciesId);
      const sel = f.uid === targetFish.uid ? 'selected' : '';
      return `<option value="${f.uid}" ${sel}>${f.shiny ? '✨ ' : ''}${sp.name} (Lv.${f.level || 1})</option>`;
    }).join('');

    fishCard.innerHTML = `
      <div class="card-title">Teach Moves to Tank Fish</div>
      <div style="display:flex; gap:6px; align-items:center;">
        <select id="sel-disc-fish" class="text-input" style="flex:1">${fishOpts}</select>
        <button id="btn-reset-moves" class="btn" title="Restore default moves">↺ Reset</button>
      </div>
      <div class="card-sub" style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4px; margin-top:4px;">
        ${targetMoves.map((m, i) => `
          <div style="background:rgba(0,0,0,0.28); padding:4px 6px; border-radius:5px; border-left:2px solid ${(TYPES[m.type] || TYPES.junk).color}">
            <div style="font-size:9px; color:var(--text-muted)">${slotNames[i]}${m.discCat ? ` · <strong>${m.id}</strong>` : ''}</div>
            <div style="font-size:11px; font-weight:700; color:#e6f2fa">${m.name}</div>
          </div>
        `).join('')}
      </div>
    `;
    fishCard.querySelector('#sel-disc-fish').onchange = (e) => { selectedFishUid = e.target.value; rerender(); };
    fishCard.querySelector('#btn-reset-moves').onclick = () => {
      targetFish.customMoves = {};
      AUDIO.playPlop();
      ctxApi.saveState();
      rerender();
    };
    bodyEl.appendChild(fishCard);

    const filterBar = document.createElement('div');
    filterBar.className = 'tier-filter-bar';
    const catColors = { ALL: '#e6f2fa', TM: '#5cb8ff', HM: '#5ee39a', TR: '#ffb347' };
    const catLabels = { ALL: `All (${MOVE_DISCS.length})`, TM: '💿 TMs (Reusable)', HM: '📘 HMs (Classic)', TR: '🔥 TRs (1-Use)' };
    for (const cat of ['ALL', 'TM', 'HM', 'TR']) {
      const b = document.createElement('button');
      b.className = 'tier-filter-btn' + (discFilter === cat ? ' active' : '');
      b.textContent = catLabels[cat];
      b.style.color = catColors[cat];
      if (discFilter === cat) b.style.borderColor = catColors[cat];
      b.onclick = () => { discFilter = cat; rerender(); };
      filterBar.appendChild(b);
    }
    bodyEl.appendChild(filterBar);

    const list = discFilter === 'ALL' ? MOVE_DISCS : MOVE_DISCS.filter(d => d.cat === discFilter);
    for (const d of list) {
      const isTR = d.cat === 'TR';
      const owned = isTR ? (state.trStock[d.id] || 0) > 0 : state.ownedDiscs.includes(d.id);
      const stock = isTR ? (state.trStock[d.id] || 0) : 0;
      const alreadyTaught = targetFish.customMoves && targetFish.customMoves[d.slot] === d.id;
      const mType = TYPES[d.type] || TYPES.junk;
      const badgeColor = catColors[d.cat];

      const card = document.createElement('div');
      card.className = 'card';
      card.style.borderLeft = `3px solid ${badgeColor}`;
      card.innerHTML = `
        <div class="card-info">
          <div class="card-title">
            <span class="tier-badge" style="color:${badgeColor}; border-color:${badgeColor}">${d.id}</span>
            <span>${d.name}</span>
            <span class="type-pill" style="color:${mType.color}">${mType.label}</span>
            ${isTR ? `<span class="badge">×${stock}</span>` : (owned ? `<span class="badge" style="color:#5ee39a">Owned ∞</span>` : '')}
          </div>
          <div class="card-sub">${d.desc} · <em>${slotNames[d.slot]}</em></div>
        </div>
        <div class="btn-row">
          ${owned
            ? `<button class="${alreadyTaught ? 'btn' : 'primary-btn'} js-teach" ${alreadyTaught ? 'disabled' : ''}>${alreadyTaught ? '✓ Taught' : 'Teach'}</button>`
            : ''}
          ${(!owned || isTR)
            ? `<button class="${state.coins >= d.cost ? 'primary-btn' : 'btn'} js-buy-disc" ${state.coins < d.cost ? 'disabled' : ''}>🐚 ${d.cost}</button>`
            : ''}
        </div>
      `;

      const buyBtn = card.querySelector('.js-buy-disc');
      if (buyBtn) {
        buyBtn.onclick = () => {
          if (state.coins < d.cost) return;
          state.coins -= d.cost;
          if (isTR) state.trStock[d.id] = (state.trStock[d.id] || 0) + 1;
          else if (!state.ownedDiscs.includes(d.id)) state.ownedDiscs.push(d.id);
          AUDIO.playUpgrade();
          ctxApi.updateHudNumbers();
          ctxApi.saveState();
          rerender();
        };
      }

      const teachBtn = card.querySelector('.js-teach');
      if (teachBtn) {
        teachBtn.onclick = () => {
          if (alreadyTaught) return;
          if (isTR) {
            if ((state.trStock[d.id] || 0) <= 0) return;
            state.trStock[d.id] -= 1;
          }
          if (!targetFish.customMoves) targetFish.customMoves = {};
          targetFish.customMoves[d.slot] = d.id;
          AUDIO.playHeal();
          ctxApi.saveState();
          rerender();
        };
      }

      bodyEl.appendChild(card);
    }
  }

  return {
    renderBattlePanel,
    computeStats
  };
})();
