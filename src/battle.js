// ============================================================================
// Abyssal Trawler — Pokémon-Style Tank Fish Battle Arena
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

  // Compute battle stats from species tier, fish size, shiny/trophy, mutation, battle level, and skills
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

  // 4 signature moves tailored to each type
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
        { id: 'elem',  name: 'Biolume Flash',  type: 'lume', power: 1.25, kind: 'dmg',  desc: 'Lume attack (1.5× vs Tide).' },
        { id: 'buff',  name: 'Glow Up',        type: 'lume', power: 0.30, kind: 'heal', desc: 'Heal 30% HP & +25% ATK.' },
        { id: 'ult',   name: 'Prism Beam',     type: 'lume', power: 1.75, kind: 'ult',  desc: 'Dazzling Lume beam (2-turn CD).' }
      ],
      abyss: [
        { id: 'basic', name: 'Deep Chomp',     type: 'junk', power: 1.0,  kind: 'dmg',  desc: 'Reliable snapping bite.' },
        { id: 'elem',  name: 'Void Crush',     type: 'abyss', power: 1.25, kind: 'dmg', desc: 'Abyss attack (1.5× vs Astral).' },
        { id: 'buff',  name: 'Ink Shroud',     type: 'abyss', power: 0.32, kind: 'heal', desc: 'Heal 32% HP & +20% ATK.' },
        { id: 'ult',   name: 'Abyssal Lure',   type: 'abyss', power: 1.75, kind: 'ult', desc: 'Crushing pressure wave (2-turn CD).' }
      ],
      astral: [
        { id: 'basic', name: 'Stardust Tap',   type: 'junk',   power: 1.0,  kind: 'dmg',  desc: 'Crisp cosmic fin jab.' },
        { id: 'elem',  name: 'Nebula Pulse',   type: 'astral', power: 1.25, kind: 'dmg',  desc: 'Astral attack (1.5× vs Lume).' },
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

  function startBattle(mode, ctxApi) {
    const tank = ctxApi.state.tank;
    if (!tank || tank.length === 0) return;

    // Build player's battle party from Aquarium residents (with Skill Tree buffs)
    const party = tank.map(f => {
      if (!f.level) f.level = 1;
      if (!f.xp) f.xp = 0;
      const st = computeStats(f, ctxApi.state);
      return {
        fish: f,
        hp: st.maxHp,
        maxHp: st.maxHp,
        atkMult: 1.0,
        ultCd: 0
      };
    });

    // Pick opponent scaled near active fish level
    const avgLvl = Math.max(1, Math.round(party.reduce((a, p) => a + (p.fish.level || 1), 0) / party.length));
    const maxZoneIdx = ctxApi.state.upgrades.winch || 0;
    const pool = SPECIES.filter(s => ZONES.findIndex(z => z.id === s.zone) <= maxZoneIdx);

    let oppSpecies = pool[Math.floor(Math.random() * pool.length)];
    let rivalName = null;
    let enemyLvl = Math.max(1, avgLvl + (mode === 'rival' ? 1 : 0));

    if (mode === 'rival') {
      const sailor = SAILORS[Math.floor(Math.random() * SAILORS.length)];
      rivalName = `${sailor.avatar} ${sailor.name}`;
      const strongPool = pool.filter(s => s.rarity !== 'trash');
      oppSpecies = strongPool[Math.floor(Math.random() * strongPool.length)] || oppSpecies;
    }

    const oppFish = ctxApi.createFishInstance(oppSpecies.id, {
      shiny: mode === 'rival' ? Math.random() < 0.18 : Math.random() < 0.08
    });
    oppFish.level = enemyLvl;
    const oppSt = computeStats(oppFish);

    session = {
      mode,
      rivalName,
      party,
      activeIdx: 0,
      enemy: {
        fish: oppFish,
        hp: oppSt.maxHp,
        maxHp: oppSt.maxHp,
        atkMult: 1.0,
        ultCd: 0
      },
      log: mode === 'rival'
        ? `${rivalName} challenges you with ${oppSpecies.name} (Lv.${enemyLvl})!`
        : `A wild ${oppSpecies.name} (Lv.${enemyLvl}) appeared from the deep!`,
      busy: false,
      result: null, // null | 'win' | 'lose'
      showSwitch: false,
      anim: { player: '', enemy: '' },
      recruited: false
    };
  }

  function hpColor(pct) {
    if (pct > 0.5) return '#5ee39a';
    if (pct > 0.22) return '#ffd166';
    return '#ff5c77';
  }

  function calcDamage(attackerUnit, defenderUnit, move, attackerState = null, defenderState = null) {
    const aSt = computeStats(attackerUnit.fish, attackerState);
    const dSt = computeStats(defenderUnit.fish, defenderState);
    const aMut = aSt.mut ? aSt.mut.id : null;
    const dMut = dSt.mut ? dSt.mut.id : null;
    const notes = [];

    // Defender dodge/phase/dazzle checks
    if (dMut === 'spectral' && Math.random() < 0.18) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Phased through!'], reflect: 0, drain: 0 };
    }
    if (dMut === 'miniature' && Math.random() < 0.18) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Nimble dodge!'], reflect: 0, drain: 0 };
    }
    if (dMut === 'biolume' && Math.random() < 0.15) {
      return { dmg: 0, eff: 1, crit: false, notes: ['Dazzled & missed!'], reflect: 0, drain: 0 };
    }

    const eff = getTypeMultiplier(move.type, dSt.type.id);
    const crit = attackerState && hasSkill(attackerState, 'sharp_fins') && Math.random() < 0.12;
    const variance = 0.88 + Math.random() * 0.24;

    let movePower = move.power;
    if (aMut === 'volcanic' && move.kind === 'ult') { movePower *= 1.25; notes.push('🔥 Scorch!'); }
    if (aMut === 'prismatic' && move.type !== 'junk') { movePower *= 1.20; }
    if (aMut === 'voltaic' && Math.random() < 0.20) { movePower *= 1.35; notes.push('⚡ Shock!'); }

    let raw = (aSt.atk * attackerUnit.atkMult * movePower * eff * (crit ? 1.5 : 1)) - (dSt.def * 0.38);
    if (attackerUnit.chilled) {
      raw *= 0.82;
      attackerUnit.chilled = false;
      notes.push('❄️ Chilled');
    }
    if (dMut === 'armored') raw *= 0.85;

    let dmg = Math.max(4, Math.round(raw * variance));

    // Poison bonus damage
    if (aMut === 'venomous') {
      const poison = Math.max(2, Math.round(defenderUnit.maxHp * 0.08));
      dmg += poison;
      notes.push(`☠️ +${poison}`);
    }

    // Frostbite chills defender's next attack
    if (aMut === 'frostbitten') {
      defenderUnit.chilled = true;
    }

    // Lifesteal & Crystalline Reflect
    const drain = aMut === 'vampiric' ? Math.max(2, Math.round(dmg * 0.25))
                : aMut === 'abyssal_mut' ? Math.max(2, Math.round(dmg * 0.20)) : 0;
    const reflect = dMut === 'crystalline' ? Math.max(2, Math.round(dmg * 0.15)) : 0;

    return { dmg, eff, crit, notes, reflect, drain };
  }

  function executePlayerMove(move, ctxApi, rerender) {
    if (!session || session.busy || session.result) return;
    const pUnit = session.party[session.activeIdx];
    const eUnit = session.enemy;
    const pSp = getSpeciesById(pUnit.fish.speciesId);

    session.busy = true;
    session.showSwitch = false;
    if (pUnit.ultCd > 0) pUnit.ultCd--;
    if (move.kind === 'ult') pUnit.ultCd = (pUnit.fish.mutation === 'chrono') ? 1 : 2;

    if (move.kind === 'heal') {
      const healAmt = Math.max(6, Math.round(pUnit.maxHp * move.power));
      pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + healAmt);
      pUnit.atkMult = Math.min(1.8, pUnit.atkMult + 0.2);
      session.log = `${pSp.name} used ${move.name}! Restored +${healAmt} HP & boosted ATK!`;
      AUDIO.playHeal();
    } else {
      const { dmg, eff, crit, notes, reflect, drain } = calcDamage(pUnit, eUnit, move, ctxApi.state, null);
      eUnit.hp = Math.max(0, eUnit.hp - dmg);
      if (drain > 0) pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + drain);
      if (reflect > 0) pUnit.hp = Math.max(1, pUnit.hp - reflect);
      session.anim.player = 'lunge-right';
      session.anim.enemy = dmg > 0 ? 'hit-flash' : '';
      const extraNotes = [
        crit ? 'CRITICAL!' : '',
        eff > 1.1 ? "Super effective!" : eff < 0.9 ? 'Resisted...' : '',
        ...notes,
        drain > 0 ? `+${drain} HP` : '',
        reflect > 0 ? `Reflect -${reflect}` : ''
      ].filter(Boolean).join(' ');
      session.log = `${pSp.name} used ${move.name}!${dmg > 0 ? ` (-${dmg} HP)` : ''}${extraNotes ? ' ' + extraNotes : ''}`;
      AUDIO.playHit(eff > 1.1 || crit);
    }
    // Celestial regen on player turn end
    if (pUnit.fish.mutation === 'celestial_mut' && pUnit.hp > 0 && pUnit.hp < pUnit.maxHp) {
      pUnit.hp = Math.min(pUnit.maxHp, pUnit.hp + Math.max(2, Math.round(pUnit.maxHp * 0.10)));
    }
    rerender();

    setTimeout(() => {
      if (!session) return;
      session.anim.player = '';
      session.anim.enemy = '';

      // Check victory
      if (eUnit.hp <= 0) {
        handleVictory(ctxApi);
        session.busy = false;
        rerender();
        return;
      }

      // Enemy turn
      enemyTurn(ctxApi, rerender);
    }, 520);
  }

  function enemyTurn(ctxApi, rerender) {
    if (!session) return;
    const pUnit = session.party[session.activeIdx];
    const eUnit = session.enemy;
    const eSp = getSpeciesById(eUnit.fish.speciesId);
    const eType = getFishType(eSp);
    const moves = getMovesForType(eType.id);

    // Simple smart AI: heal if low HP occasionally, otherwise pick attack
    let move;
    if (eUnit.hp < eUnit.maxHp * 0.35 && Math.random() < 0.35) {
      move = moves[2];
    } else if (eUnit.ultCd === 0 && Math.random() < 0.3) {
      move = moves[3];
      eUnit.ultCd = 2;
    } else {
      move = Math.random() < 0.6 ? moves[1] : moves[0];
    }
    if (eUnit.ultCd > 0 && move.kind !== 'ult') eUnit.ultCd--;

    if (move.kind === 'heal') {
      const healAmt = Math.max(5, Math.round(eUnit.maxHp * move.power * 0.85));
      eUnit.hp = Math.min(eUnit.maxHp, eUnit.hp + healAmt);
      session.log = `Foe ${eSp.name} used ${move.name}! (+${healAmt} HP)`;
      AUDIO.playHeal();
    } else {
      const { dmg, eff, notes, reflect, drain } = calcDamage(eUnit, pUnit, move, null, ctxApi.state);
      pUnit.hp = Math.max(0, pUnit.hp - dmg);
      if (drain > 0) eUnit.hp = Math.min(eUnit.maxHp, eUnit.hp + drain);
      if (reflect > 0) eUnit.hp = Math.max(0, eUnit.hp - reflect);
      session.anim.enemy = 'lunge-left';
      session.anim.player = dmg > 0 ? 'hit-flash' : '';
      const extraNotes = [
        eff > 1.1 ? 'Super effective!' : eff < 0.9 ? 'Resisted!' : '',
        ...notes,
        reflect > 0 ? `Reflected -${reflect}!` : ''
      ].filter(Boolean).join(' ');
      session.log = `Foe ${eSp.name} used ${move.name}!${dmg > 0 ? ` (-${dmg} HP)` : ''}${extraNotes ? ' ' + extraNotes : ''}`;
      AUDIO.playHit(eff > 1.1);
    }
    rerender();

    setTimeout(() => {
      if (!session) return;
      session.anim.enemy = '';
      session.anim.player = '';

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
    }, 520);
  }

  function handleVictory(ctxApi) {
    session.result = 'win';
    const eUnit = session.enemy;
    const eSp = getSpeciesById(eUnit.fish.speciesId);
    const eRar = RARITIES[eSp.rarity] || RARITIES.common;

    const dojoLvl = (ctxApi.state.upgrades && ctxApi.state.upgrades.dojo) || 0;
    const bountyMult = hasSkill(ctxApi.state, 'champ_bounty') ? 1.5 : 1.0;
    const activeUnit = session.party[session.activeIdx];
    const gildedMult = (activeUnit && activeUnit.fish.mutation === 'gilded') ? 1.3 : 1.0;
    const coinReward = Math.round((18 + eSp.baseValue * 0.65) * (session.mode === 'rival' ? 1.8 : 1.0) * (1 + dojoLvl * 0.15) * bountyMult * gildedMult);
    const xpReward = Math.round((16 + eRar.rank * 12) * (session.mode === 'rival' ? 1.5 : 1.0) * (1 + dojoLvl * 0.20));

    ctxApi.state.coins += coinReward;
    ctxApi.state.battleWins = (ctxApi.state.battleWins || 0) + 1;
    ctxApi.state.battleStreak = (ctxApi.state.battleStreak || 0) + 1;

    // Award XP to active fish (bench fish earn 40%, or 100% with Mentor Aura skill; mutation xpMult applies!)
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
    session.log = `Victory! Won 🐚 ${coinReward} & +${xpReward} XP!${leveledUpName ? ` 🎉 ${leveledUpName} leveled up!` : ''}`;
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
      fleeBtn.textContent = session.result ? 'Back to Lobby' : 'Run Away';
      fleeBtn.onclick = () => {
        session = null;
        rerender();
      };
      actionsEl.appendChild(fleeBtn);
    }

    // Check if player has fish in their tank
    if (ctxApi.state.tank.length === 0) {
      bodyEl.innerHTML = `<div class="empty-state">Your Aquarium has no fish yet!<br/>Move at least one fish from your <strong>🪣 Bucket</strong> into your <strong>🐠 Tank</strong> to enter the Battle Arena.</div>`;
      return;
    }

    // Sub-Tab Switcher when not mid-battle: Arena | TMs / HMs / TRs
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
    }

    // Lobby View
    if (!session) {
      const summary = document.createElement('div');
      summary.className = 'card card-col';
      summary.innerHTML = `
        <div class="card-title">Battle with Your Aquarium Team! <span class="badge">Wins: ${wins} · Streak: ${streak}🔥</span></div>
        <div class="card-sub">
          💧 Tide &gt; 🌑 Abyss &gt; ✨ Astral &gt; ⚡ Lume &gt; 💧 Tide · 🔩 Junk is neutral &amp; tanky.<br/>
          Winning grants <strong>Sand Dollars 🐚</strong>, <strong>Fish XP &amp; Levels</strong>, and a chance to recruit wild challengers!
        </div>
        <div class="btn-row" style="margin-top:4px;">
          <button id="btn-wild-battle" class="primary-btn">🌊 Wild Encounter</button>
          <button id="btn-rival-battle" class="btn" style="border-color:var(--accent-warm); color:var(--accent-warm);">⚓ Rival Sailor Duel</button>
        </div>
      `;
      summary.querySelector('#btn-wild-battle').onclick = () => {
        startBattle('wild', ctxApi);
        rerender();
      };
      summary.querySelector('#btn-rival-battle').onclick = () => {
        startBattle('rival', ctxApi);
        rerender();
      };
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

    // Active Battle View
    const pUnit = session.party[session.activeIdx];
    const eUnit = session.enemy;
    const pSt = computeStats(pUnit.fish);
    const eSt = computeStats(eUnit.fish);
    const pPct = Math.max(0, pUnit.hp / pUnit.maxHp);
    const ePct = Math.max(0, eUnit.hp / eUnit.maxHp);
    const xpPct = Math.min(100, Math.round(((pUnit.fish.xp || 0) / xpForNextLevel(pSt.lvl)) * 100));

    const stage = document.createElement('div');
    stage.className = 'battle-stage';
    stage.innerHTML = `
      <!-- Enemy Row -->
      <div class="battle-row enemy-row">
        <div class="battle-hud-box">
          <div class="battle-name-line">
            <span style="color:${eUnit.fish.shiny ? '#ffe57f' : eSt.rar.color}">
              ${session.rivalName ? `${session.rivalName}'s ` : 'Wild '}${eUnit.fish.shiny ? '✨ ' : ''}${eSt.sp.name}
            </span>
            <span>Lv.${eSt.lvl}</span>
          </div>
          <div class="battle-meta-line">
            ${ctxApi.tierBadgeHtml(eSt.sp.rarity)}
            ${eSt.mut ? `<span class="mut-badge" style="color:${eSt.mut.color}; border-color:${eSt.mut.color}">🧬 ${eSt.mut.name}</span>` : ''}
            <span class="type-pill" style="color:${eSt.type.color}">${eSt.type.label}</span>
            <span style="margin-left:auto">${eUnit.hp}/${eUnit.maxHp} HP</span>
          </div>
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${Math.round(ePct * 100)}%; background:${hpColor(ePct)};"></div>
          </div>
        </div>
        <div class="battle-sprite-pad enemy ${session.anim.enemy}">
          <img src="${SPRITES.getFishDataUrl(eSt.sp.id, eUnit.fish.shiny)}" alt="" />
        </div>
      </div>

      <!-- Player Row -->
      <div class="battle-row player-row">
        <div class="battle-hud-box">
          <div class="battle-name-line">
            <span style="color:${pUnit.fish.shiny ? '#ffe57f' : pSt.rar.color}">
              ${pUnit.fish.shiny ? '✨ ' : ''}${pSt.sp.name}${pUnit.fish.trophy ? ' ★' : ''}
            </span>
            <span>Lv.${pSt.lvl}</span>
          </div>
          <div class="battle-meta-line">
            ${ctxApi.tierBadgeHtml(pSt.sp.rarity)}
            ${pSt.mut ? `<span class="mut-badge" style="color:${pSt.mut.color}; border-color:${pSt.mut.color}">🧬 ${pSt.mut.name}</span>` : ''}
            <span class="type-pill" style="color:${pSt.type.color}">${pSt.type.label}</span>
            <span style="margin-left:auto">${pUnit.hp}/${pUnit.maxHp} HP</span>
          </div>
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${Math.round(pPct * 100)}%; background:${hpColor(pPct)};"></div>
          </div>
          <div class="xp-bar-wrap" title="XP: ${pUnit.fish.xp || 0}/${xpForNextLevel(pSt.lvl)}">
            <div class="xp-bar-fill" style="width:${xpPct}%;"></div>
          </div>
        </div>
        <div class="battle-sprite-pad player ${session.anim.player}">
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
        recBtn.textContent = ` net Recruit ${eSt.sp.name} to Bucket`;
        recBtn.textContent = `🕸️ Recruit ${eSt.sp.name} to Bucket`;
        recBtn.onclick = () => {
          if (hasSkill(ctxApi.state, 'champ_bounty')) {
            eUnit.fish.level = (eUnit.fish.level || 1) + 1;
          }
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
      againBtn.onclick = () => {
        startBattle(session.mode, ctxApi);
        rerender();
      };
      postRow.appendChild(againBtn);

      const lobbyBtn = document.createElement('button');
      lobbyBtn.className = 'btn';
      lobbyBtn.textContent = 'Lobby';
      lobbyBtn.onclick = () => {
        session = null;
        rerender();
      };
      postRow.appendChild(lobbyBtn);

      bodyEl.appendChild(postRow);
      return;
    }

    // Moves Grid (supports taught TMs, HMs, and TRs!)
    const moves = getMovesForFish(pUnit.fish);
    const grid = document.createElement('div');
    grid.className = 'moves-grid';

    moves.forEach(m => {
      const onCd = m.kind === 'ult' && pUnit.ultCd > 0;
      const mType = TYPES[m.type] || TYPES.junk;
      const eff = m.kind === 'heal' ? 1 : getTypeMultiplier(m.type, eSt.type.id);
      const effTag = eff > 1.1 ? ' <span style="color:#5ee39a">2×▲</span>' : eff < 0.9 ? ' <span style="color:#ff7b7b">▼</span>' : '';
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

    // Switch Party Fish bar (if >1 fish in tank)
    if (session.party.length > 1) {
      const swRow = document.createElement('div');
      swRow.className = 'btn-row';
      session.party.forEach((u, idx) => {
        if (idx === session.activeIdx) return;
        const sp = getSpeciesById(u.fish.speciesId);
        const b = document.createElement('button');
        b.className = 'btn';
        b.disabled = session.busy || u.hp <= 0;
        b.textContent = `🐠 Switch: ${sp.name} (${u.hp}/${u.maxHp})`;
        b.onclick = () => {
          session.activeIdx = idx;
          session.log = `Switched to ${sp.name}!`;
          AUDIO.playPlop();
          rerender();
        };
        swRow.appendChild(b);
      });
      bodyEl.appendChild(swRow);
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

    // Target Fish Selector + Current Move Loadout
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
    fishCard.querySelector('#sel-disc-fish').onchange = (e) => {
      selectedFishUid = e.target.value;
      rerender();
    };
    fishCard.querySelector('#btn-reset-moves').onclick = () => {
      targetFish.customMoves = {};
      AUDIO.playPlop();
      ctxApi.saveState();
      rerender();
    };
    bodyEl.appendChild(fishCard);

    // Filter Bar: ALL / TM (Reusable) / HM (Permanent) / TR (Single-Use)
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
          if (isTR) {
            state.trStock[d.id] = (state.trStock[d.id] || 0) + 1;
          } else if (!state.ownedDiscs.includes(d.id)) {
            state.ownedDiscs.push(d.id);
          }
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
