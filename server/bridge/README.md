# AsteriaCore → website database bridge contract

This is the integration contract for the Paper server's AsteriaCore exporter. The current website Worker already has the authenticated `/api/bridge/sync` receiver. The production D1 binding and server exporter must both be configured before live records appear.

## Endpoint and authentication

- URL: `https://asteriamc.com/api/bridge/sync`
- Method: `POST`
- Headers: `Authorization: Bearer <BRIDGE_TOKEN>` and `Content-Type: application/json`
- Maximum batch: 100 players.
- Recommended sync: after player join/quit and every 60 seconds for online players; optionally do a bounded initial backfill for known players.
- Perform all HTTP work asynchronously, never on the Paper main thread.

## Payload contract

```json
{
  "pluginVersion": "AsteriaCore-0.4.x",
  "players": [
    {
      "uuid": "00000000-0000-0000-0000-000000000000",
      "username": "ExamplePlayer",
      "overallLevel": 42,
      "overallXp": 183500,
      "overallRankKey": "journeyman",
      "overallRankName": "Journeyman",
      "firstJoined": 1797350400000,
      "lastSeen": 1797354000000,
      "skills": {
        "Mining": {"level": 30, "xp": 8500, "rankKey": "expert", "rankName": "Expert"},
        "Magika": {"level": 12, "xp": 950, "rankKey": "apprentice", "rankName": "Apprentice"}
      },
      "masteries": [
        {"skill": "Mining", "tier": "Apprentice", "unlockedAt": 1797354000000, "rewardStatus": "implemented"}
      ],
      "achievements": [
        {"key": "first_dungeon_clear", "unlockedAt": 1797354000000}
      ],
      "prayer": {
        "level": 8,
        "xp": 420,
        "points": 32,
        "unlockedPrayers": ["protection_from_melee"]
      },
      "equipment": [
        {"slot": "head", "itemKey": "asteria:starguard_helm", "displayName": "Starguard Helm", "rarity": "rare"}
      ],
      "accessories": [
        {"slot": "ring_1", "itemKey": "asteria:signet_of_dawn", "displayName": "Signet of Dawn", "rarity": "epic"}
      ]
    }
  ]
}
```

All timestamps are Unix milliseconds. Discipline keys must match the Worker registry exactly: Mining, Excavation, Woodcutting, Farming, Fishing, Combat, Archery, Defense, Agility, Smithing, Enchanting, Alchemy, Construction, Exploration, Commerce, Runecrafting, Magika. Mastery tiers are the registered tier names from Novice through Transcendent. Prayer is a separate service, not silently added to the 17-discipline list.

Equipment and accessory snapshots contain only slot IDs, stable item IDs, display names, and rarity labels. Never send serialized ItemStacks, NBT, inventory contents, IP addresses, or staff-only metadata.

## Account linking

The server-side `/asterialink` command should call `POST /api/bridge/link-code` with the same bearer token and `{ "uuid": "<player UUID>", "username": "<name>" }`. Display the returned one-time code to that player; it expires after ten minutes. The website then completes the Discord OAuth flow. Never accept a code supplied by another player as proof of ownership.

## Release gates

1. D1 health reports connected and schema-ready.
2. AsteriaCore exporter authenticates successfully; invalid tokens return 401.
3. A test player sync updates level, rank, all available skills, masteries, Prayer, equipment, accessories, and achievements.
4. Repeated identical syncs are idempotent and do not duplicate rows.
5. The Worker reports a recent bridge heartbeat and plugin version.
6. Private player profiles remain absent from public search/leaderboards until the player opts in.
7. Public search returns no UUID, Discord ID, session token, NBT, or private metadata.
8. Account linking uses one-time codes and Discord OAuth; no Discord secrets are exposed client-side.
```
