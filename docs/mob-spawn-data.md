# Down Goes Goliath: mob spawn data

Taken from the game's own tables (`src/data/waves.js`, `src/data/foes.js`, `src/sim/spawner.js`). The wave table is Vampire Survivors' Mad Forest, row for row, and so are the regular enemies' and bosses' health, touch damage, knockback and XP. Goliath and everything under "Different from Vampire Survivors" are this game's own. The same data for importing is in `mob-spawn-data.json`, which also has chest odds, event timings and the most enemies alive at once in each wave.

## How spawning works

1. Every spawn interval, the game counts the regular enemies that are alive. Bosses, rushes and the thorn ring don't count.
2. Below the wave's minimum, it spawns enough at once to reach the minimum, but never past 300 alive in total. It works through the wave's enemy list from the first name each time, so the first enemy listed is spawned most.
3. At or above the minimum, it spawns one of each enemy type in the wave.
4. At 300 or more alive (everything counted), no regular enemies spawn. Bosses and events still do. A rush comes in thinner if it would push the street past 420.
5. Enemies appear just outside the screen on a random side. The first 10 start nearer, each a little further out than the last. Rushes start a bit further out, and a thorn ring appears around the player.
6. Regular enemies and bosses left too far behind are moved back to the edge of the screen. They are not removed.
7. A new wave spawns the moment it starts, and its boss comes with it.

**The clock.** Mad Forest is 30 minutes and this run is 15. For the first 3 minutes the wave clock runs at normal speed. From 3:00 to 6:00 it speeds up smoothly to 2.43 times, and it stays there. Spawn intervals shrink with it. "Interval, real" is the interval in the middle of the wave.

**Getting harder (not from Vampire Survivors).** Every enemy's health except Goliath's rises from ×1 at 5:00 to ×2.5 at 14:00. Walking speed rises from ×1 at 4:00 to ×1.35 at 12:00; rushes, thorn rings and Goliath don't speed up. Hard mode adds ×1.6 health and ×1.5 touch damage.

**Different from Vampire Survivors.** The faster clock, the health and speed rise, the 420 ceiling on rushes, moving stragglers back (there, regular enemies can despawn), The Herald always coming (there, its counterpart needs Arcanas switched on), and Goliath in place of The Reaper.

## Waves

"Health" is the time multiplier in the middle of the wave, before hard mode. 
The last two columns are measured: averages over 4 full games played by the test bot with damage to him switched off.

| Wave | Starts | Enemies | Minimum alive | Interval, source | Interval, real | Boss | Event | Health | Spawned | Alive, average |
| ---: | ---: | --- | ---: | ---: | ---: | --- | --- | ---: | ---: | ---: |
| 1 | 0:00 | Bone Skitter | 15 | 1 s | 1.00 s |  |  | ×1 | 74 | 25 |
| 2 | 1:00 | Husk, Skitter | 30 | 1 s | 1.00 s | Gilt Skitter |  | ×1 | 128 | 42 |
| 3 | 2:00 | Skitter, Red Skitter, Bone Skitter | 50 | 0.5 s | 0.50 s |  | 50 bats rush across, 3 times | ×1 | 519 | 113 |
| 4 | 3:00 | Visor | 40 | 0.25 s | 0.21 s | Gilt Skitter | 50 bats rush across, 2 times, 10% chance each | ×1 | 254 | 95 |
| 5 | 3:50 | Visor, Wisp | 30 | 1 s | 0.65 s |  | 50 bats rush across, 2 times, 10% chance each | ×1 | 135 | 74 |
| 6 | 4:29 | Verdigris Slag | 10 | 1 s | 0.55 s | Reaver | 100 thorns in a ring | ×1 | 162 | 94 |
| 7 | 5:01 | Husk, Verdigris Slag | 20 | 0.5 s | 0.24 s |  | 50 bats rush across, 2 times, 10% chance each | ×1.04 | 241 | 99 |
| 8 | 5:30 | Red Skitter, Bone Skitter, Slag | 80 | 0.5 s | 0.22 s | Gilt Skitter | 50 bats rush across, 6 times, 80% chance each | ×1.12 | 616 | 218 |
| 9 | 5:56 | Husk | 100 | 1.5 s | 0.62 s | Gloomwing | 50 bats rush across, 3 times, 80% chance each | ×1.19 | 284 | 144 |
| 10 | 6:21 | Gloomwing, Husk | 30 | 0.5 s | 0.21 s | Silver Skitter | 50 bats rush across, 3 times, 70% chance each | ×1.26 | 341 | 159 |
| 11 | 6:46 | Slag, Verdigris Slag | 10 | 0.5 s | 0.21 s | Reaver Lord | 100 thorns in a ring | ×1.33 | 338 | 215 |
| 12 | 7:11 | Visor | 300 | 0.1 s | 0.04 s | The Herald | 50 bats rush across, 2 times, 10% chance each | ×1.4 | 903 | 300 |
| 13 | 7:35 | Street Hound, Wisp, Visor | 20 | 0.25 s | 0.10 s | Gilt Skitter | 50 bats rush across, 2 times, 10% chance each | ×1.47 | 512 | 268 |
| 14 | 8:00 | Street Hound, Wisp ×2 | 150 | 0.5 s | 0.21 s |  | Two overlapping streams of 20 ghosts rushing across, 21 times each, 70% chance every time | ×1.53 | 970 | 266 |
| 15 | 8:25 | Gloomwing, Street Hound | 20 | 0.1 s | 0.04 s | Silver Skitter |  | ×1.6 | 690 | 275 |
| 16 | 8:49 | Street Hound, Gloomwing, Verdigris Slag | 100 | 0.1 s | 0.04 s | Master Hound | 100 thorns in a ring, 80% chance | ×1.67 | 722 | 294 |
| 17 | 9:14 | Reaver, Slag, Verdigris Slag | 100 | 0.1 s | 0.04 s | Gilt Skitter |  | ×1.74 | 713 | 286 |
| 18 | 9:39 | Brute | 20 | 1 s | 0.41 s |  |  | ×1.81 | 59 | 143 |
| 19 | 10:04 | Brute, Slag | 60 | 0.5 s | 0.21 s | Silver Skitter |  | ×1.88 | 255 | 116 |
| 20 | 10:28 | Brute, Slag | 100 | 0.5 s | 0.21 s |  |  | ×1.95 | 321 | 146 |
| 21 | 10:53 | Brute, Verdigris Slag, Gloomwing | 100 | 0.1 s | 0.04 s | Warlord | Two overlapping streams of 50 bats rushing across, 21 times each, 70% chance every time | ×2.01 | 1724 | 322 |
| 22 | 11:18 | Thornstalk | 300 | 0.1 s | 0.04 s | Gazebloom, The Herald |  | ×2.08 | 781 | 299 |
| 23 | 11:42 | Thornstalk, Brute | 200 | 0.1 s | 0.04 s | Gilt Skitter |  | ×2.15 | 644 | 282 |
| 24 | 12:07 | Thornstalk, Brute | 300 | 0.1 s | 0.04 s | Silver Skitter |  | ×2.22 | 887 | 299 |
| 25 | 12:32 | Thornstalk, Brute | 300 | 0.1 s | 0.04 s | Gazebloom |  | ×2.29 | 874 | 299 |
| 26 | 12:56 | Gazebloom | 100 | 0.1 s | 0.04 s | The Blue Bloom | 100 thorns in a ring, 6 times | ×2.36 | 834 | 300 |
| 27 | 13:21 | Gazebloom, Thornstalk | 150 | 0.1 s | 0.04 s |  |  | ×2.43 | 820 | 273 |
| 28 | 13:46 | Brute, Slag, Verdigris Slag | 300 | 0.1 s | 0.04 s | Gilt Skitter | 20 ghosts rush across at the start, then 20 more times | ×2.5 | 1385 | 309 |
| 29 | 14:11 | Gloomwing, Gilt Skitter | 300 | 0.1 s | 0.04 s |  |  | ×2.5 | 1127 | 299 |
| 30 | 14:35 | Gilt Skitter, Silver Skitter | 300 | 0.1 s | 0.04 s | Gilt Skitter | 50 bats rush across at the start, then 19 more times (20 in Vampire Survivors; the last would land as Goliath arrives) | ×2.5 | 1588 | 344 |

At 15:00 the street is cleared and Goliath arrives, with at least 45 Husks and Visors around him, checked every 0.41 s. Each time he loses a third of his health, another ring of 100 thorns closes in for about 10 seconds.

## Event timing

When each rush or ring can come. "Gap, source" is Vampire Survivors' own figure. The count of 100 thorns comes from the wiki's general entry for this event, not from its Mad Forest page.

| Wave | What | First | Times | Chance each time | Gap, source | Gap, real | Ring lasts |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 50 bats | 2:05 | 3 | 100% | 5 s | 5.0 s |  |
| 4 | 50 bats | 3:05 | 2 | 10% | 5 s | 4.7 s |  |
| 5 | 50 bats | 3:54 | 2 | 10% | 5 s | 3.5 s |  |
| 6 | 100 thorns | 4:29 | 1 | 100% |  |  | 18 s |
| 7 | 50 bats | 5:04 | 2 | 10% | 5 s | 2.5 s |  |
| 8 | 50 bats | 5:33 | 6 | 80% | 5 s | 2.2 s |  |
| 9 | 50 bats | 6:03 | 3 | 80% | 15 s | 6.2 s |  |
| 10 | 50 bats | 6:27 | 3 | 70% | 15 s | 6.2 s |  |
| 11 | 100 thorns | 6:46 | 1 | 100% |  |  | 25 s |
| 12 | 50 bats | 7:13 | 2 | 10% | 5 s | 2.1 s |  |
| 13 | 50 bats | 7:37 | 2 | 10% | 5 s | 2.1 s |  |
| 14 | 20 ghosts | 8:00 | 21 | 70% | 1.2 s | 0.5 s |  |
| 14 | 20 ghosts | 8:01 | 21 | 70% | 2.3 s | 0.9 s |  |
| 16 | 100 thorns | 8:49 | 1 | 80% |  |  | 25 s |
| 21 | 50 bats | 10:53 | 21 | 70% | 1.2 s | 0.5 s |  |
| 21 | 50 bats | 10:54 | 21 | 70% | 2.3 s | 0.9 s |  |
| 26 | 100 thorns | 13:01 | 6 | 100% | 10 s | 4.1 s | 7 s |
| 28 | 20 ghosts | 13:46 | 1 | 100% |  |  |  |
| 28 | 20 ghosts | 13:47 | 20 | 100% | 3 s | 1.2 s |  |
| 30 | 50 bats | 14:35 | 1 | 100% |  |  |  |
| 30 | 50 bats | 14:37 | 19 | 100% | 3 s | 1.2 s |  |

## Boss chests

Chance that a boss's chest holds five or three items. The Herald gives an augment instead. The Gloomwing boss and the two Gazebloom bosses carry no chest.

| Wave | Boss | Five items | Three items |
| ---: | --- | ---: | ---: |
| 2 | Gilt Skitter | 0% | 0% |
| 4 | Gilt Skitter | 0% | 5% |
| 6 | Reaver | 1% | 5% |
| 8 | Gilt Skitter | 3% | 10% |
| 10 | Silver Skitter | 3% | 10% |
| 11 | Reaver Lord | 3% | 10% |
| 13 | Gilt Skitter | 1% | 5% |
| 15 | Silver Skitter | 3% | 10% |
| 16 | Master Hound | 3% | 10% |
| 17 | Gilt Skitter | 1% | 5% |
| 19 | Silver Skitter | 3% | 10% |
| 21 | Warlord | 3% | 10% |
| 23 | Gilt Skitter | 3% | 10% |
| 24 | Silver Skitter | 3% | 10% |
| 26 | The Blue Bloom | 3% | 10% |
| 28 | Gilt Skitter | 3% | 10% |
| 30 | Gilt Skitter | 3% | 10% |

## Enemies

"Speed" is a share of the player's walking speed (160 units a second). "× level" means health is multiplied by the player's level when it spawns.

| Enemy | Vampire Survivors enemy | Health | Touch damage | Speed | Knockback | XP |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Skitter | Pipeestrello 1 | 1 | 5 | 39% | 1 | 1 |
| Red Skitter | Pipeestrello 2 | 5 | 5 | 39% | 1 | 1 |
| Bone Skitter | Pipeestrello 3 | 5 | 5 | 39% | 1 | 1 |
| Husk | Zombie | 10 | 10 | 28% | 0.8 | 1 |
| Visor | Skeleton | 15 | 10 | 28% | 1 | 2 |
| Wisp | Ghost | 10 | 5 | 56% | 0 | 1.5 |
| Slag | Mudman 1 | 70 | 10 | 28% | 0.3 | 2.5 |
| Verdigris Slag | Mudman 2 | 150 | 10 | 28% | 0.3 | 2.5 |
| Reaver | Mantichana | 500 | 20 | 22% | 0 | 3 |
| Gloomwing | Giant Bat | 270 | 10 | 39% | 0.1 | 2.5 |
| Street Hound | Werewolf | 180 | 14 | 36% | 0.8 | 2 |
| Brute | Big Mummy | 500 | 20 | 22% | 0 | 3 |
| Thornstalk | Flower Wall | 30 × level | 1 | 6% | 1 | 2 |
| Gazebloom | Venus | 500 | 20 | 22% | 0 | 3 |
| Gilt Skitter | Glowing Bat | 50 × level | 10 | 39% | 1 | 30 |
| Silver Skitter | Silver Bat | 50 × level | 10 | 39% | 1 | 30 |
| Skitter Rush | Pipeestrello (swarm) | 1 | 1 | 196% | 1 | 1 |
| Wisp Rush | Ghost (swarm) | 10 | 5 | 196% | 0 | 1.5 |
| Gilt Skitter (boss) | Glowing Bat | 50 × level | 10 | 39% | 1 | 30 |
| Silver Skitter (boss) | Silver Bat | 50 × level | 10 | 39% | 1 | 30 |
| The Herald (boss) | Glowing Bat (Arcana holder) | 50 × level | 10 | 39% | 1 | 30 |
| Reaver Lord (boss) | Mantichana (boss) | 150 × level | 20 | 45% | 0 | 50 |
| Master Hound (boss) | Werewolf (boss 1) | 200 × level | 20 | 36% | 0.1 | 2 |
| Warlord (boss) | Big Mummy (boss) | 250 × level | 20 | 22% | 0 | 25 |
| The Blue Bloom (boss) | Giant Blue Venus | 150 × level | 30 | 45% | 0 | 50 |
| GOLIATH | none, made for this game | 1800 × level | 30 | 29% | 0 | 0 |

Three regular enemies also show up as bosses (Reaver, Gloomwing, Gazebloom). They are 12 to 15% bigger, with the same health.

## Sources

- https://vampire.survivors.wiki/w/Mad_Forest
- https://vampire-survivors.fandom.com/wiki/Mad_Forest
- https://vampire-survivors.fandom.com/wiki/Enemies
