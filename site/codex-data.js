window.ASTERIA_SKILLS = [
  {
    "name": "Mining",
    "description": "Mine stone and ore. The mastery list covers deeper deposits and ways to work underground.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅰ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "MINING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Miner's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Miner title, a mining profile emblem, and the Mining Journal entry that tracks ore and stone statistics.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Stonewise",
        "type": "Passive",
        "description": "Gain 5% additional Mining XP from eligible natural stone and ore activity. This bonus affects Mining XP only.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Prospector's Pulse",
        "type": "Active · 120s cooldown",
        "description": "Activate a 6-second prospecting pulse that highlights naturally generated eligible ore veins within 10 blocks using particles. It does not reveal containers, player-placed blocks, or blocks in protected regions.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Deep Pockets",
        "type": "Passive",
        "description": "Gain a 5% chance for one additional eligible raw-ore drop after normal Fortune processing. The bonus is capped, cannot duplicate rare custom loot, and respects the server's per-block drop ceiling.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Focused Strike",
        "type": "Active · 45s cooldown",
        "description": "Break a 3×3 plane of eligible natural stone or deepslate centered on the targeted block. Ores, containers, tile entities, and protected blocks are excluded; tool durability is charged for every block.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Geode Seeker",
        "type": "Passive & collection",
        "description": "Unlock a small chance to find Geode Fragments while mining eligible deep natural stone. Fragments are used in Mining contracts and selected profession recipes; they are not direct currency.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Vein Miner I",
        "type": "Active · 60s cooldown",
        "description": "Mine up to four connected blocks of the same eligible ore type in one activation. Every block consumes tool durability and normal drops are calculated individually. Fortune applies normally, without duplicated drops.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Deep Delver",
        "type": "Active · 180s cooldown",
        "description": "Gain Haste II for 20 seconds while underground. The effect is disabled in protected build regions and does not stack with itself.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Vein Miner II",
        "type": "Active upgrade · 45s cooldown",
        "description": "Upgrade Vein Miner to affect up to eight connected blocks of the same eligible ore type. All durability, region, tool, and drop checks remain enforced.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Heart of the Mountain",
        "type": "Ultimate active · 600s cooldown",
        "description": "For 30 seconds, gain Haste III and access to a 16-block Prospector's Pulse. The ability also grants a brief Mining XP bonus. It does not multiply item drops or bypass protection. Unlock the Transcendent Miner title and animated mountain emblem.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Excavation",
    "description": "Dig soil, clay, sand and gravel. This skill covers buried finds rather than ore veins.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅱ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "EXCAVATION",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Digger's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Digger title, an Excavation emblem, and a field journal for tracked terrain materials.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Groundwise",
        "type": "Passive",
        "description": "Gain 5% additional Excavation XP from eligible natural soft-terrain blocks.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Surveyor's Sweep",
        "type": "Active · 60s cooldown",
        "description": "Excavate a 3×3 area of eligible natural soft-terrain blocks centered on the targeted block. Containers, ores, player-placed blocks, and protected blocks are excluded; shovel durability is charged per block.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Sifter's Eye",
        "type": "Passive",
        "description": "Gain a small chance to recover Sifted Relic Fragments from natural sand, gravel, and clay. Fragments support excavation contracts and collection rewards.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Earthshaper's Reach",
        "type": "Active upgrade · 90s cooldown",
        "description": "Upgrade Surveyor's Sweep to a 5×5 area. The ability previews its affected area before confirmation and still respects claims, WorldGuard, block filters, and tool durability.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Buried Cache",
        "type": "Active · 180s cooldown",
        "description": "Scan a 12-block radius for a configured buried-cache signal. A successful scan points toward a server-placed cache node; it does not reveal player containers or protected builds.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Claywright's Craft",
        "type": "Recipes & utility",
        "description": "Unlock specialist clay processing and decorative terracotta recipes, plus the Excavator's Sifter workstation recipe.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Fossil Finder",
        "type": "Passive & collection",
        "description": "Unlock rare Fossil Imprints from designated natural gravel and clay deposits. Complete fossil sets for cosmetic relic displays and high-tier excavation contracts.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Seismic Sweep",
        "type": "Active upgrade · 120s cooldown",
        "description": "Upgrade the sweep to a 7×7 eligible soft-terrain area. A confirmation step is required; the ability has a strict block cap and cannot affect ores, structures, or protected regions.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Worldshaper",
        "type": "Ultimate active · 600s cooldown",
        "description": "Use a 9×9 terrain-shaping sweep with an explicit preview and confirmation. It affects only approved natural soft blocks, consumes durability, and is disabled where region rules prohibit it. Unlock the Worldshaper title and animated earth sigil.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Woodcutting",
    "description": "Harvest timber and gather materials from trees. See the mastery list for the planned tools and techniques.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅲ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "FORAGING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Forester's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Forester title, a Woodcutting emblem, and a forestry journal.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Sapling Savvy",
        "type": "Passive",
        "description": "Increase eligible sapling and stick recovery chances from natural tree harvesting by 5%, subject to normal loot caps.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Timberfall",
        "type": "Active · 90s cooldown",
        "description": "Fell a connected natural tree containing up to 16 eligible logs. The ability checks tree connectivity, consumes axe durability per log, and excludes player-built structures and protected blocks.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Green Return",
        "type": "Toggleable utility",
        "description": "Unlock optional automatic replanting for eligible harvested trees. The player must carry the matching sapling; replanting respects claims, soil, light, and region rules.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Heartwood",
        "type": "Passive",
        "description": "Gain a 3% chance for an additional eligible log from natural trees. Bonus drops are capped and do not apply to custom rare loot.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Canopy Runner",
        "type": "Active · 120s cooldown",
        "description": "Gain Speed II for 15 seconds while in a configured forest biome. The effect ends if the player leaves the qualifying area or enters a restricted region.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Lumbercraft",
        "type": "Recipes & workstation",
        "description": "Unlock the Timberwright's Bench and a collection of advanced beams, carved timber, supports, and decorative wood recipes.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Forest's Favor",
        "type": "Active · 180s cooldown",
        "description": "Send a growth pulse to up to five nearby player-planted saplings, consuming the required configured growth material. It cannot grow trees inside protected or restricted regions without permission.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Titan's Axe",
        "type": "Active upgrade · 60s cooldown",
        "description": "Upgrade Timberfall to affect up to 48 connected natural logs. The ability requires a suitable axe, charges durability per block, and presents a confirmation for large trees.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Verdant Avatar",
        "type": "Ultimate active · 600s cooldown",
        "description": "For 30 seconds, gain enhanced tree-harvesting speed and automatic replanting for eligible trees when matching saplings are available. Unlock the Verdant Avatar title and a forest-themed aura.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Farming",
    "description": "Grow crops and raise animals. The mastery list covers harvest bonuses, tools and recipes.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅳ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "FARMING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Fieldhand's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Fieldhand title, a Farming emblem, and a farm ledger tracking harvests and crop variety.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Green Thumb",
        "type": "Passive",
        "description": "Gain a 3% chance for one additional eligible crop yield from mature crops. The effect does not duplicate rare seeds or custom event drops.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Replanting Hand",
        "type": "Toggleable utility",
        "description": "Automatically replant eligible mature crops after harvesting when the player carries the matching seed. Players can toggle the feature in the Farming menu.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Crop Rotation",
        "type": "Passive & challenge",
        "description": "Gain 10% bonus Farming XP for the first qualifying harvest of three different crop families per daily cycle. The bonus encourages variety rather than repetitive farming.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Harvest Surge",
        "type": "Active · 60s cooldown",
        "description": "Harvest a 3×3 area of mature eligible crops and replant them when matching seeds are available. Immature crops and protected plots are untouched.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Soilkeeper",
        "type": "Passive",
        "description": "Reduce eligible farmland trampling and gain a 5% chance to recover an extra seed from mature crops. The protection does not override other players' claims.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Orchardist",
        "type": "Recipes & profession",
        "description": "Unlock orchard crop recipes, specialist fruit preserves, and the Orchardist's Workbench. Adds configured orchard tasks to Farming progression.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Bountiful Fields",
        "type": "Active · 120s cooldown",
        "description": "Upgrade Harvest Surge to a 5×5 mature-crop harvest. It preserves normal crop rules, consumes seeds for replanting, and respects plot ownership.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Pasture Master",
        "type": "Passive & utility",
        "description": "Unlock Rancher's Bond: a whistle ability that calls the player's registered nearby livestock toward them. Also unlocks advanced feed and animal-care recipes; it does not duplicate animals.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Nature's Blessing",
        "type": "Ultimate active · 600s cooldown",
        "description": "Apply a growth pulse to eligible crops in a 7×7 owned plot by consuming configured fertilizer. Unlock the Nature's Blessing title, a harvest aura, and a rare seed recipe.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Fishing",
    "description": "Catch fish and look up plans for bait, rare catches and fishing rewards.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅴ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "FISHING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Angler's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Angler title, a Fishing emblem, and a catch ledger.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Baitcraft",
        "type": "Recipes & utility",
        "description": "Unlock three basic custom bait recipes. Bait is consumed on cast and provides a modest configured bite-time bonus in eligible waters.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Keen Eye",
        "type": "Passive & active utility",
        "description": "Reveal nearby configured fish shoals with water-surface particles. Shoals indicate favorable fishing areas but do not guarantee rare loot.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Deepwater Technique",
        "type": "Passive",
        "description": "Gain 10% additional Fishing XP and a small increase to configured rare-fish odds in eligible deepwater biomes.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Treasureline",
        "type": "Passive & collection",
        "description": "Unlock a chance to recover Treasureline Fragments from eligible catches. Fragments contribute to fishing collections and special bait recipes.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Tidal Cast",
        "type": "Active · 120s cooldown",
        "description": "For 30 seconds, improve bite speed and modestly increase eligible treasure opportunities. The effect does not guarantee rare items or stack with itself.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Double Haul",
        "type": "Passive",
        "description": "Gain an 8% chance to receive one additional common fish from a successful catch. Rare fish, custom relics, and economy items are excluded from duplication.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Angler's Cache",
        "type": "Content unlock",
        "description": "Unlock deepwater fishing events, advanced bait, and a set of unique regional catches with collection rewards.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Leviathan Lure",
        "type": "Active · 300s cooldown",
        "description": "Use a crafted lure to initiate a short, skill-based rare-fish encounter in qualifying waters. The encounter is personal, has a cooldown, and cannot spawn a hostile world boss.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Master of Tides",
        "type": "Ultimate active · 600s cooldown",
        "description": "For 45 seconds, greatly improve bite speed and rare-fish odds; the first successful qualifying catch has a guaranteed chance to be an Asterian deepwater species. Unlock the Master of Tides title and aquatic aura.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Combat",
    "description": "Fight hostile mobs at close range. The mastery list includes melee attacks and ways to control a fight.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅵ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "FIGHTING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Armsman's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Armsman title, a Combat emblem, and a battle record.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Battle Rhythm",
        "type": "Passive",
        "description": "Deal 3% additional melee damage to eligible hostile mobs. Bosses and PvP use separate balancing rules.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Cleave",
        "type": "Active · 60s cooldown",
        "description": "Strike a forward arc, damaging up to five nearby hostile mobs for configured weapon-scaled damage. It consumes normal attack durability and does not hit protected entities.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Executioner",
        "type": "Passive",
        "description": "Deal 12% additional damage to eligible non-boss hostile mobs below 25% health. Boss damage is capped separately.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "War Cry",
        "type": "Active · 180s cooldown",
        "description": "Issue a battle cry that grants the player and nearby party members a modest damage bonus for 12 seconds. The effect is PvE-focused and does not stack.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Combo Master",
        "type": "Passive",
        "description": "Build up to five combo stacks by landing distinct melee hits within four seconds. Each stack grants 1% PvE melee damage; stacks reset after inactivity.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Whirlwind",
        "type": "Active · 90s cooldown",
        "description": "Perform a spinning strike that damages nearby hostile mobs around the player. Damage is weapon-scaled, has a target cap, and cannot hit protected entities.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Slayer's Mark",
        "type": "Active · 120s cooldown",
        "description": "Mark one hostile target for 15 seconds. The player's attacks deal 15% additional damage to that target; boss bonuses are capped and the mark cannot be applied to protected players.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Berserker's Resolve",
        "type": "Conditional passive · 240s internal cooldown",
        "description": "When reduced below 30% health, gain Strength I and Resistance I for six seconds. Triggers automatically once per cooldown and cannot chain with other emergency effects.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Avatar of War",
        "type": "Ultimate active · 600s cooldown",
        "description": "For 20 seconds, gain a substantial PvE melee damage increase and limited capped healing from damage dealt. Boss healing is reduced; PvP effects are disabled or heavily scaled. Unlock the Avatar of War title and battle aura.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Archery",
    "description": "Fight with a bow or crossbow. The mastery list covers specialty shots and ranged equipment.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅶ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "ARCHERY",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Fletcher's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Fletcher title, an Archery emblem, and a ranged-combat record.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Steady Hand",
        "type": "Passive",
        "description": "Deal 5% additional damage with fully charged arrows against eligible hostile mobs.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Piercing Shot",
        "type": "Active · 60s cooldown",
        "description": "Fire a focused arrow that can pass through up to two eligible hostile targets. It consumes an arrow and respects line of sight and region rules.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Hunter's Focus",
        "type": "Active · 90s cooldown",
        "description": "Mark one hostile target for 10 seconds. The player's next charged arrow against it deals 10% additional PvE damage.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Volley",
        "type": "Active · 75s cooldown",
        "description": "Fire a three-arrow fan that consumes three arrows. Each projectile deals reduced weapon-scaled damage and has a strict target cap.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Eagle Eye",
        "type": "Active · 120s cooldown",
        "description": "Highlight eligible hostile mobs within 24 blocks for eight seconds, provided line of sight is available. It does not reveal players through walls.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Concussive Arrow",
        "type": "Active · 90s cooldown",
        "description": "Fire a special arrow that applies a brief knockback and slow effect to eligible non-boss hostile mobs. Bosses receive reduced control effects.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Phantom Fletching",
        "type": "Utility · 60s cooldown",
        "description": "Conjure one temporary spectral arrow for the next shot. It expires if unused and cannot be stockpiled or sold.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Arrow Rain",
        "type": "Active · 180s cooldown",
        "description": "Call a controlled volley of up to eight arrows into a marked 5×5 area. It consumes configured ammunition or a crafted charge and is PvE-focused.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Celestial Barrage",
        "type": "Ultimate active · 600s cooldown",
        "description": "Call a dramatic 20-arrow barrage into a marked area with a boss-aware damage cap. The ability requires line of sight and a clear target zone. Unlock the Celestial Archer title and projectile trail.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Defense",
    "description": "Use shields and armor to defend yourself. Planned abilities include ways to protect nearby players.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅷ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "DEFENSE",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Shieldbearer's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Shieldbearer title, a Defense emblem, and a defensive record.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Iron Skin",
        "type": "Passive",
        "description": "Reduce eligible PvE damage by 3%. Boss and PvP damage are calculated under separate caps.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Bulwark",
        "type": "Active · 120s cooldown",
        "description": "Create a personal barrier that absorbs damage equal to 15% of maximum health over eight seconds. The barrier cannot stack with itself.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Shield Wall",
        "type": "Active · 180s cooldown",
        "description": "Grant nearby party members 8% damage reduction for 12 seconds. The effect has a party-size cap and does not stack.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Second Wind",
        "type": "Conditional passive · 300s cooldown",
        "description": "When health falls below 30%, restore 15% of maximum health. Triggers automatically and cannot activate while another emergency heal is running.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Unyielding",
        "type": "Passive",
        "description": "Gain 20% knockback resistance and an additional 5% damage reduction while actively blocking with a shield.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Counterguard",
        "type": "Active · 90s cooldown",
        "description": "Enter a five-second counter stance. The next eligible melee hit is partially reflected to its attacker and briefly staggers non-boss hostile mobs.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Guardian's Aegis",
        "type": "Active · 180s cooldown",
        "description": "Create a 12-second party ward that absorbs a limited amount of incoming damage for nearby allies. The ward has a shared absorption cap.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Last Stand",
        "type": "Conditional passive · 300s cooldown",
        "description": "When health falls below 20%, gain 40% damage reduction for six seconds. This cannot trigger while invulnerable or stack with another Last Stand effect.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Aegis of Asteria",
        "type": "Ultimate active · 600s cooldown",
        "description": "Protect nearby party members with a large shared barrier for 12 seconds and cleanse one configured minor movement debuff. The barrier has a strict cap and cannot grant invulnerability. Unlock the Aegis title and shield aura.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Agility",
    "description": "Train movement and see proposed upgrades for jumping, dashing and safer landings.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅸ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "AGILITY",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Pathfinder's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Pathfinder title, an Agility emblem, and a traversal record.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Fleetfoot",
        "type": "Passive",
        "description": "Gain a small movement-speed bonus while out of combat. The bonus is disabled in protected races or restricted events where configured.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Vault",
        "type": "Active · 45s cooldown",
        "description": "Perform a forward vault over a short distance. The landing is collision-checked and cannot pass through walls or protected barriers.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Featherfall",
        "type": "Passive",
        "description": "Reduce eligible fall damage by 30%. Void damage and configured lethal hazards remain unaffected.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Windstep",
        "type": "Active · 30s cooldown",
        "description": "Dash up to six blocks in the direction faced, stopping safely at collision boundaries. It cannot cross protected barriers or bypass region checks.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Trailblazer",
        "type": "Passive & discovery",
        "description": "After entering a newly discovered biome, gain a short movement-speed boost and bonus Agility XP. The discovery bonus is account-limited per biome.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Double Jump",
        "type": "Active movement ability · 20s cooldown",
        "description": "Unlock one controlled mid-air jump after leaving the ground. It resets only on landing and cannot be chained into infinite flight.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Grappling Line",
        "type": "Nexo utility item · 90s cooldown",
        "description": "Unlock a custom grappling tool with limited charges that pulls the player toward a valid anchor point. It cannot attach to protected or inaccessible blocks.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Blinkstep",
        "type": "Active · 120s cooldown",
        "description": "Teleport a short distance, up to eight blocks, to a collision-safe visible location. It cannot pass through walls, cross region boundaries, or enter protected interiors.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Tempest Stride",
        "type": "Ultimate active · 600s cooldown",
        "description": "Gain Speed III for 15 seconds and two safe Windstep charges during the effect. Unlock the Tempest Stride title and a wind-trail cosmetic.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Smithing",
    "description": "Forge and repair tools, weapons and armor. See which upgrades are planned in the mastery list.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅹ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": null,
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Forgehand's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Forgehand title, a Smithing emblem, and a recipe ledger.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Tempered Edge",
        "type": "Passive",
        "description": "Equipment crafted through the Asteria smithing system gains 5% additional starting durability, up to configured item caps.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Salvager's Bench",
        "type": "Workstation & utility",
        "description": "Unlock a salvaging workstation that dismantles eligible custom equipment into a controlled portion of its crafting materials. Rare components are never guaranteed.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Masterwork Patterns I",
        "type": "Recipes",
        "description": "Unlock three Tier-I masterwork blueprints for a weapon, tool, and armor piece. Each requires skill-appropriate materials and a smithing station.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Reinforcement",
        "type": "Upgrade system",
        "description": "Unlock one reinforcement upgrade for eligible custom equipment, improving durability or a configured defensive/offensive stat. Each item has a limited reinforcement count.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Alloycraft",
        "type": "Recipes & materials",
        "description": "Unlock two specialist alloy recipes and associated equipment patterns. Alloy production consumes scarce inputs and is not a currency-generation method.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Rune Socket Frame",
        "type": "Equipment utility",
        "description": "Unlock the ability to forge a socket frame into eligible equipment. Enchanters provide the runes that occupy the socket; socket capacity is item-limited.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Relic Forging",
        "type": "High-tier recipes",
        "description": "Unlock relic-grade equipment blueprints requiring boss, exploration, or profession materials. Relic gear has unique appearances and controlled stat budgets.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Asterian Alloy",
        "type": "Rare material & recipes",
        "description": "Unlock the Asterian Alloy recipe and a set of Legendary equipment patterns. The alloy requires rare account-bound or tradeable inputs configured by the server.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Godforge",
        "type": "Ultimate workstation & blueprint",
        "description": "Unlock the Godforge workstation and one Mythic masterwork blueprint. The resulting item has a unique Nexo model, title display, and strict equipment-stat cap.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Enchanting",
    "description": "Improve equipment with enchantments. The mastery list covers proposed rune and gear upgrades.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅺ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "ENCHANTING",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Arcanist's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Arcanist title, an Enchanting emblem, and an arcane research journal.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Arcane Insight",
        "type": "Passive & interface",
        "description": "Unlock detailed previews of eligible enchantment outcomes and gain 5% additional Enchanting XP from qualifying actions.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Runic Imprint",
        "type": "Recipes & utility",
        "description": "Unlock basic runes and the ability to apply them to Smithing-created socket frames. Each rune has a defined effect and item compatibility list.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Resonance",
        "type": "Passive",
        "description": "Reduce the resource cost of qualifying Asteria rune applications by 5%. This does not reduce vanilla XP costs unless explicitly configured.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Spellbound",
        "type": "Custom enchantment",
        "description": "Unlock the Echo enchantment: a low-probability repeat of one eligible non-damaging item effect. It has an internal cooldown and cannot duplicate consumables or rare drops.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Arcane Ward",
        "type": "Passive",
        "description": "Reduce configured magical or potion-effect damage by 5%. It does not reduce ordinary melee or environmental damage.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Elemental Infusion",
        "type": "Active · 120s cooldown",
        "description": "Imbue an eligible weapon for 20 seconds with a selected elemental effect. The effect adds controlled bonus damage or a small status effect against eligible PvE targets.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Dual Sigil",
        "type": "Equipment utility",
        "description": "Unlock a second rune socket on eligible high-tier equipment. The second socket requires a rare frame and cannot exceed the item's total stat budget.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Mythic Infusion",
        "type": "High-tier recipe",
        "description": "Unlock one Mythic rune recipe with a distinctive visual effect and a powerful but bounded passive. It requires Legendary materials and an eligible socketed item.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Asterian Ascension",
        "type": "Ultimate enchantment",
        "description": "Unlock the Asterian Ascension rune and an arcane aura. The rune provides a signature high-tier effect on one compatible item, with a strict cap and no stacking with duplicate copies.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Alchemy",
    "description": "Mix potions and ingredients. The Alchemy guide covers the brewing stations and recipe levels.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "Ⅻ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": "ALCHEMY",
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Apothecary's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Apothecary title, an Alchemy emblem, and a reagent journal.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Herbalist",
        "type": "Passive",
        "description": "Custom Asteria brews created by the player gain 5% additional duration, subject to potion-specific maximums.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Catalyst",
        "type": "Passive",
        "description": "Gain a 5% chance to preserve one eligible common ingredient when completing a custom brewing recipe. Rare ingredients are excluded.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Elixir Recipes I",
        "type": "Recipes",
        "description": "Unlock three custom elixirs: a modest Fortitude tonic, a focused Swiftness draught, and a Mining focus tincture. Each has a defined duration and cooldown policy.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Double Distill",
        "type": "Passive",
        "description": "Gain an 8% chance to produce one additional potion from an eligible custom batch. The effect cannot duplicate rare elixirs or high-tier flasks.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Transmutation",
        "type": "Workstation & utility",
        "description": "Unlock a reagent transmutation recipe that converts configured common reagents into an uncommon reagent. Daily output is capped and inputs are consumed.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Volatile Concoction",
        "type": "Recipe & active item",
        "description": "Unlock throwable alchemical concoctions with controlled area effects. The recipe supports a small set of damage, slow, or healing variants with PvP restrictions.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Master Brewer",
        "type": "Recipes & workstation",
        "description": "Unlock the Master Brewer's Alembic and advanced elixirs with stronger but longer-cooldown effects. Recipes require ingredients from multiple skills.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Philosopher's Flask",
        "type": "Rare item",
        "description": "Unlock a multi-charge flask containing a selected advanced elixir. Charges are finite, the flask is soulbound or otherwise non-duplicable, and refills require rare materials.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Grand Elixir",
        "type": "Ultimate recipe · 1800s use limit",
        "description": "Unlock one signature Grand Elixir with a powerful temporary combination of configured effects. It has a long personal cooldown, cannot stack with itself, and grants the Grand Alchemist title.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Construction",
    "description": "Train as a builder. Furniture patterns are in testing and use the same Construction skill as ordinary building.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "ⅩⅢ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": null,
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Mason's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Mason title, a Construction emblem, and a building portfolio.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Builder's Eye",
        "type": "Passive",
        "description": "Gain 5% additional Construction XP for qualifying varied block placements and approved project milestones.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Decorator's Palette",
        "type": "Recipes & content",
        "description": "Unlock a starter collection of custom decorative blocks, banners, trims, and furniture through Nexo.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Scaffolding Kit",
        "type": "Utility item",
        "description": "Unlock a deployable temporary scaffolding kit. Placed scaffolding expires after a configured duration and cannot be used to bypass claims or region protections.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Builder's Wand",
        "type": "Custom tool",
        "description": "Unlock a placement wand that places a limited line or small plane of blocks from the player's inventory. It works only in areas where the player has build permission and has a strict per-use block cap.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Blueprint I",
        "type": "Blueprint utility",
        "description": "Unlock one personal blueprint slot for capturing an approved build within the player's own plot. The system stores a bounded template and checks permissions before preview or placement.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Architect's Table",
        "type": "Workstation & recipes",
        "description": "Unlock the Architect's Table, advanced furniture recipes, structural trim sets, and a second blueprint slot.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Blueprint II",
        "type": "Blueprint utility upgrade",
        "description": "Unlock controlled rotate and paste functions for owned blueprints within the player's own plot. Placement consumes the required blocks, has a 256-block cap, and observes WorldGuard and claim rules.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Guild Architect",
        "type": "Content & capacity",
        "description": "Unlock five blueprint slots, a premium architectural collection, and access to advanced construction contracts. No unrestricted WorldEdit access is granted.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Asterian Architect",
        "type": "Ultimate cosmetic & content",
        "description": "Unlock the exclusive Asterian Citadel decorative set, a personal Architect's Crest, and a signature build aura. The reward is prestigious and does not override plot permissions.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Exploration",
    "description": "Discover landmarks and travel between places you’ve found. Waystone and expedition features are listed as they’re tested.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "ⅩⅣ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": null,
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Pathfinder's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Pathfinder title, an Exploration emblem, and a discovery journal.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Cartographer's Compass",
        "type": "Nexo utility item",
        "description": "Unlock a compass that points toward the nearest configured undiscovered biome or landmark within its search range.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Surveyor's Mark",
        "type": "Waypoint utility",
        "description": "Unlock five personal map waypoints with custom labels. Waypoints are informational and do not grant teleport access.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Relic Hunter",
        "type": "Discovery ability",
        "description": "Reveal configured hidden relic-cache signals near eligible ruins and landmarks. Cache rewards are personal, limited, and cannot reveal player containers.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Trailblazer's Camp",
        "type": "Utility & travel",
        "description": "Unlock a deployable expedition campsite that records a return point. Returning to it requires a crafted camp token and a cooldown; it cannot bypass combat or region restrictions.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Biome Scholar",
        "type": "Passive & collection",
        "description": "Gain 10% bonus Exploration XP for first discoveries in distinct biome families and unlock a detailed biome compendium.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Expedition Leader",
        "type": "Group content",
        "description": "Unlock party expedition contracts with shared objectives, role rewards, and a personal completion record. Rewards are capped per daily cycle.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Ancient Atlas",
        "type": "Nexo utility item",
        "description": "Unlock an atlas that indicates the direction and approximate distance to the nearest undiscovered configured landmark. It does not reveal exact coordinates until the landmark is discovered.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Waygate Attunement",
        "type": "Travel network",
        "description": "Unlock fast travel between discovered server waystones for a configured currency or travel token cost. Travel is disabled during combat and in restricted areas.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Asterian Pathfinder",
        "type": "Ultimate travel unlock",
        "description": "Unlock a personal attunable waystone with one linked destination and a long cooldown. Additional destinations require exploration achievements and server approval. Unlock the Asterian Pathfinder title and map aura.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Commerce",
    "description": "Trade with other players and work toward marketplace unlocks. See the mastery list for planned features.",
    "experience": "Check the server’s skill menu for the activities it currently counts toward this skill.",
    "glyph": "ⅩⅤ",
    "xpStatus": "This skill exists. The activities that award XP have not all been rechecked.",
    "auraSkill": null,
    "rewards": [
      {
        "tier": "Novice",
        "level": 1,
        "name": "Merchant's Mark",
        "type": "Identity & progression",
        "description": "Unlock the Merchant title, a Commerce emblem, and a trade ledger.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Apprentice",
        "level": 5,
        "name": "Appraiser",
        "type": "Interface & utility",
        "description": "Unlock an appraisal interface that displays configured reference values, recent market ranges, and item metadata. Values are informational, not guaranteed sale prices.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Practitioner",
        "level": 10,
        "name": "Stallholder",
        "type": "Market access",
        "description": "Unlock a personal market stall with up to five active listings, subject to server marketplace rules.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Journeyman",
        "level": 20,
        "name": "Broker",
        "type": "Market access & contracts",
        "description": "Increase the listing limit to ten and unlock merchant contracts that reward Commerce XP for fulfilled trades without creating currency from nothing.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Specialist",
        "level": 30,
        "name": "Bargainmaker",
        "type": "Passive",
        "description": "Reduce eligible listing fees by 5%. Taxes, minimum fees, and anti-abuse rules still apply.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Expert",
        "level": 40,
        "name": "Trade Route",
        "type": "Contracts",
        "description": "Unlock rotating trade-route contracts involving several item categories or NPC destinations. Rewards are paid from configured sinks or bounded reward pools.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Master",
        "level": 50,
        "name": "Guild Trader",
        "type": "Market access & cosmetic",
        "description": "Increase the listing limit to twenty and unlock a personal merchant-stall theme and Guild Trader title ornament.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Grandmaster",
        "level": 65,
        "name": "Market Analyst",
        "type": "Market intelligence",
        "description": "Unlock price-history summaries, demand indicators, and supply trends for eligible items. Information does not guarantee profit or manipulate prices.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Legendary",
        "level": 80,
        "name": "Master of Coin",
        "type": "Passive & market access",
        "description": "Reduce eligible transaction fees by a further 5% and unlock advanced shop analytics. Total fee reduction is capped by server policy.",
        "implementationStatus": "status_unmapped"
      },
      {
        "tier": "Transcendent",
        "level": 100,
        "name": "Tycoon of Asteria",
        "type": "Ultimate market access & cosmetic",
        "description": "Unlock a premium merchant-hall stall, up to thirty active listings, the Tycoon title, and an exclusive merchant crest. It grants no currency, admin permissions, or bypass of market rules.",
        "implementationStatus": "status_unmapped"
      }
    ]
  },
  {
    "name": "Prayer",
    "description": "Choose one sacred blessing at a time. Prayer remains a separate progression service with five registered blessings and its own point, drain and activation rules.",
    "experience": "Prayer points and progression are governed by the existing Prayer service. Use the in-game Prayer interface for current point sources and balance.",
    "glyph": "✦",
    "xpStatus": "The five blessing effects passed server-side tests. Exact point gains, activation, drain, cap and termination rules remain defined by the authoritative Prayer registry.",
    "milestoneCount": 5,
    "progressionLabel": "5 registered blessings",
    "progressionHeading": "REGISTERED PRAYER BLESSINGS",
    "detailNote": "Prayer has five existing blessings. One blessing may be active at a time; the exact point costs, drain, cap and stop conditions are not replaced by this reference.",
    "rewards": [
      {
        "tier": "Blessing I",
        "level": 1,
        "name": "Guardian",
        "type": "Protective blessing",
        "icon": "⬡",
        "description": "Protective blessing and the first registered Wayfarer altar unlock.",
        "implementationStatus": "staging_verified"
      },
      {
        "tier": "Blessing II",
        "level": 8,
        "name": "Fervor",
        "type": "Offensive blessing",
        "icon": "⚔",
        "description": "Offensive blessing. The documented guide records +1 melee damage.",
        "implementationStatus": "staging_verified"
      },
      {
        "tier": "Blessing III",
        "level": 18,
        "name": "Pilgrim",
        "type": "Movement blessing",
        "icon": "➤",
        "description": "Movement-focused blessing for travel and support.",
        "implementationStatus": "staging_verified"
      },
      {
        "tier": "Blessing IV",
        "level": 35,
        "name": "Vigil",
        "type": "Defensive blessing",
        "icon": "◈",
        "description": "Defensive blessing with a documented fall-safety effect.",
        "implementationStatus": "staging_verified"
      },
      {
        "tier": "Blessing V",
        "level": 55,
        "name": "Aegis",
        "type": "Defensive blessing",
        "icon": "⬟",
        "description": "Fifth registered blessing. Its exact effect and point behavior remain defined by the authoritative Prayer registry.",
        "implementationStatus": "staging_verified"
      }
    ]
  },
  {
    "name": "Magika",
    "description": "Cast and prepare spells with wands and staves. The in-game spellbook shows their actual unlocks, mana and rune costs.",
    "experience": "Use the existing Wandcasting system and its authoritative spellbook. Spell unlock levels, base and adjusted mana, rune costs, cooldowns, and blocked-cast behavior remain defined by the current Core registry.",
    "glyph": "✧",
    "xpStatus": "Check the in-game spellbook for active unlocks and costs.",
    "milestoneCount": 10,
    "progressionLabel": "10 Wandcasting records",
    "progressionHeading": "WANDCASTING REGISTRY",
    "detailNote": "The runtime registry contains ten Magika/Wandcasting progression records. The existing spellbook lists 24 spells across four schools with exact levels, mana, rune costs, and cooldowns. This public index intentionally does not invent replacement mastery names or alter spell rules.",
    "rewards": []
  }
];

window.ASTERIA_RUNECRAFTING = {
  "name": "Runecrafting",
  "description": "A supporting Rune Foundry progression track for elemental and astral rune recipes. Its membership in the runtime discipline registry remains pending reconciliation.",
  "experience": "Use /runecrafting in Survival in a Magika-enabled world. The Foundry consumes the exact ingredients from the main inventory and returns the rune batch. Cancelled or rejected transactions must not consume ingredients or grant XP.",
  "xpStatus": "Five rune recipes passed test-server checks. In-game visuals still need testing.",
  "milestoneCount": 5,
  "progressionHeading": "RUNE FOUNDRY RECIPE MILESTONES"
};

window.ASTERIA_RUNE_RECIPES = [
  {
    "tier": "Aether Rune",
    "level": 1,
    "name": "Aether Rune Recipe",
    "type": "Rune recipe",
    "description": "1 Cobblestone + 1 Flint → 12 Aether Runes. Grants 8 Runecrafting XP per committed batch.",
    "implementationStatus": "staging_verified"
  },
  {
    "tier": "Ember Rune",
    "level": 6,
    "name": "Ember Rune Recipe",
    "type": "Rune recipe",
    "description": "1 Clay Ball + 1 Coal → 12 Ember Runes. Grants 12 Runecrafting XP per committed batch.",
    "implementationStatus": "staging_verified"
  },
  {
    "tier": "Frost Rune",
    "level": 8,
    "name": "Frost Rune Recipe",
    "type": "Rune recipe",
    "description": "1 Clay Ball + 1 Snowball → 12 Frost Runes. Grants 14 Runecrafting XP per committed batch.",
    "implementationStatus": "staging_verified"
  },
  {
    "tier": "Tempest Rune",
    "level": 12,
    "name": "Tempest Rune Recipe",
    "type": "Rune recipe",
    "description": "1 Clay Ball + 1 Copper Ingot → 12 Tempest Runes. Grants 18 Runecrafting XP per committed batch.",
    "implementationStatus": "staging_verified"
  },
  {
    "tier": "Astral Rune",
    "level": 35,
    "name": "Astral Rune Recipe",
    "type": "Rune recipe",
    "description": "1 Clay Ball + 1 Amethyst Shard + 1 Lapis Lazuli → 8 Astral Runes. Grants 30 Runecrafting XP per committed batch.",
    "implementationStatus": "staging_verified"
  }
];
