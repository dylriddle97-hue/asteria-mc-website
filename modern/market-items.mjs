// Item art and names for the public Marketplace. The art is unmodified Minecraft 26.4 item and block
// art; see docs/MARKETPLACE-ACCESS.md. An item without art gets a neutral tile, never a wrong picture.
export const icons=new Set(`
acacia_log acacia_planks allium amethyst_block amethyst_shard andesite apple azalea azure_bluet baked_potato bamboo basalt beef beetroot
beetroot_seeds birch_log birch_planks black_dye black_wool blackstone blaze_powder blaze_rod blue_dye blue_ice blue_orchid blue_wool bone bone_meal
book bow bowl bread breeze_rod bricks brown_dye brown_mushroom brown_wool bucket cactus cake calcite carrot cauldron chainmail_boots
chainmail_chestplate chainmail_helmet chainmail_leggings charcoal cherry_log cherry_planks cherry_sapling chicken chorus_fruit clay clay_ball clock
coal coal_block cobbled_deepslate cobblestone cocoa_beans cod compass cooked_beef cooked_chicken cooked_cod cooked_mutton cooked_porkchop
cooked_rabbit cooked_salmon cookie copper_block copper_ingot cornflower crimson_fungus cyan_dye dandelion dark_oak_log dark_oak_planks deepslate
diamond diamond_axe diamond_block diamond_boots diamond_chestplate diamond_helmet diamond_hoe diamond_leggings diamond_pickaxe diamond_shovel
diamond_sword diorite dirt dragon_breath dried_kelp dried_kelp_block dripstone_block echo_shard egg elytra emerald emerald_block enchanted_book
ender_pearl experience_bottle feather fermented_spider_eye filled_map firework_rocket fishing_rod flint flint_and_steel flowering_azalea ghast_tear
glass glass_bottle glistering_melon_slice glow_berries glow_ink_sac glow_lichen glowstone_dust gold_block gold_ingot gold_nugget golden_apple
golden_axe golden_boots golden_carrot golden_chestplate golden_helmet golden_hoe golden_leggings golden_pickaxe golden_shovel golden_sword granite
gravel gray_dye gray_wool green_dye green_wool gunpowder hay_block heart_of_the_sea heavy_weighted_pressure_plate honey_block honey_bottle honeycomb
honeycomb_block hopper ice ink_sac iron_axe iron_bars iron_block iron_boots iron_chain iron_chestplate iron_door iron_helmet iron_hoe iron_ingot
iron_leggings iron_nugget iron_pickaxe iron_shovel iron_sword iron_trapdoor jungle_log jungle_planks kelp lantern lapis_block lapis_lazuli leather
light_blue_dye light_gray_dye light_weighted_pressure_plate lightning_rod lilac lily_of_the_valley lily_pad lime_dye magenta_dye magma_cream
mangrove_log mangrove_planks map melon melon_seeds melon_slice minecart moss_block mutton name_tag nautilus_shell nether_star nether_wart
netherite_axe netherite_boots netherite_chestplate netherite_helmet netherite_hoe netherite_ingot netherite_leggings netherite_pickaxe
netherite_shovel netherite_sword netherrack oak_log oak_planks obsidian orange_dye orange_tulip oxeye_daisy packed_ice pale_oak_log pale_oak_planks
paper peony phantom_membrane pink_dye pink_petals pink_tulip popped_chorus_fruit poppy porkchop potato powered_rail prismarine_crystals
prismarine_shard pufferfish pumpkin pumpkin_pie pumpkin_seeds purple_dye quartz rabbit rabbit_foot rabbit_hide rail raw_copper raw_gold raw_iron
red_dye red_mushroom red_tulip red_wool redstone redstone_block rose_bush rotten_flesh saddle salmon sand sandstone sea_pickle seagrass shears
slime_ball snowball soul_lantern soul_sand soul_soil spider_eye spore_blossom spruce_log spruce_planks stick stone stone_axe stone_bricks stone_hoe
stone_pickaxe stone_shovel stone_sword string sugar sugar_cane sunflower sweet_berries torchflower totem_of_undying trident tropical_fish tuff
turtle_scute vine warped_fungus wheat wheat_seeds white_concrete white_dye white_terracotta white_tulip white_wool wooden_axe wooden_hoe
wooden_pickaxe wooden_shovel wooden_sword yellow_dye yellow_wool
`.trim().split(/\s+/));
// Only names that differ from the plain id, for example "beef" is "Raw Beef".
const names={amethyst_block:"Block of Amethyst", beef:"Raw Beef", chicken:"Raw Chicken", coal_block:"Block of Coal", cod:"Raw Cod", cooked_beef:"Steak", copper_block:"Block of Copper", diamond_block:"Block of Diamond", dragon_breath:"Dragon's Breath", emerald_block:"Block of Emerald", experience_bottle:"Bottle o' Enchanting", filled_map:"Map", flint_and_steel:"Flint and Steel", gold_block:"Block of Gold", hay_block:"Hay Bale", heart_of_the_sea:"Heart of the Sea", iron_block:"Block of Iron", lapis_block:"Block of Lapis Lazuli", leather_chestplate:"Leather Tunic", leather_helmet:"Leather Cap", leather_leggings:"Leather Pants", lily_of_the_valley:"Lily of the Valley", map:"Empty Map", mutton:"Raw Mutton", porkchop:"Raw Porkchop", quartz:"Nether Quartz", rabbit:"Raw Rabbit", rabbit_foot:"Rabbit's Foot", redstone:"Redstone Dust", redstone_block:"Block of Redstone", salmon:"Raw Salmon", slime_ball:"Slimeball", totem_of_undying:"Totem of Undying", vine:"Vines"};
export const itemName=id=>names[id]||id.split('_').map(w=>/^(of|the|on|a)$/.test(w)?w:w[0]?.toUpperCase()+w.slice(1)).join(' ');
