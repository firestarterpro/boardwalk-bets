# Master character art prompt

Six characters still need a walking sheet that matches their fighter picture, and the Tennessee Talkin' host needs properly drawn blonde hair. The game uses recolored stand-ins until these arrive.

## How to run it

1. Start one new Gemini chat. Paste the whole master prompt below.
2. For each batch, attach the pictures named in the table and send the short batch line.
3. Save each result with the exact file name shown, in `02-gemini-outputs/masters` (host pictures go in `masters/tennessee-talkin`). Do not overwrite the old ones: the new names end in `_v2`.
4. Say "the new art is in" and Claude removes the backgrounds, lines up the frames, checks them and installs them.

| Batch | Attach these | Send this |
|---|---|---|
| 1 | `velvet_vanessa_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 1` |
| 2 | `sailor_sam_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 2` |
| 3 | `lucky_larry_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 3` |
| 4 | `dice_rolling_duke_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 4` |
| 5 | `coin_cup_charlie_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 5` |
| 6 | `roulette_rita_brawl_cutout.png`, `slick_velvet_walk_sheet.png` | `Run batch 6` |
| 7 | `01charactermaster.png`, `02characterbackwoods.png`, `03charactercinderella.png` | `Run batch 7` |

## Master prompt

```text
You are the character artist for Boardwalk Dynamite, a family-friendly 1970s cruise-ship adventure game. I will run seven batches in this chat, one at a time. Wait for me to say "Run batch N" and attach reference pictures. Make only that batch, then stop.

RULES FOR EVERY BATCH
- The attached character picture is the truth. Keep the same person: face, age, hair, facial hair, glasses, outfit, colors and shoes.
- Use the skin tone written in the batch. The cast is meant to show a wide range of complexions, so do not drift toward one shared brown.
- Everyone is a fully clothed adult. No text, labels, numbers, grid lines, borders, shadows on the ground or watermarks.
- If something does not match the rules, fix it before you show it to me.

WALKING SHEET FORMAT (batches 1 to 6)
- One image, 4:3 landscape, at least 2048 x 1536.
- Exactly 8 columns and 4 rows: 32 equal cells, one full-body figure in each.
- Row 1 walks toward the viewer. Row 2 walks left. Row 3 walks right. Row 4 walks away from the viewer.
- The 8 columns are one smooth walking loop: contact, down, passing, up, then the same with the other leg. Arms swing opposite the legs.
- Match the style and proportions of the attached slick_velvet_walk_sheet.png: crisp pixel art, large head, short body, dark outline.
- Same height, same size and same foot line in every cell. Center each figure, leave clear space around it, and let nothing touch or cross into the next cell.
- Hats, props and hair stay the same in all 32 cells and are drawn correctly from the front, side and back.
- Background: one flat solid magenta, #FF00FF, with no gradient. Use no magenta in the character.

BATCH 1: Velvet Vanessa. Save as velvet_vanessa_walk_sheet_v2.png
Black woman, light skin with warm golden undertones. Large round dark brown afro, gold hoop earrings, deep purple flared jumpsuit with gold side stripes, wide gold belt, gold bracelets, gold platform shoes. Calm and elegant walk.

BATCH 2: Sailor Sam. Save as sailor_sam_walk_sheet_v2.png
Black man, deep dark brown skin. White sailor cap, short black hair, thick moustache, short-sleeved white sailor top with a navy collar and navy neckerchief, navy bell-bottom trousers, brass belt buckle, dark shoes, anchor tattoo on the forearm. Strong, steady walk.

BATCH 3: Lucky Larry. Save as lucky_larry_walk_sheet_v2.png
Black man, light brown skin. Short rounded afro, moustache, sideburns, emerald green flared suit, gold-and-cream patterned open-collar shirt, brown shoes. No glasses. Hopeful, bouncy walk.

BATCH 4: Dice-Rolling Duke. Save as dice_rolling_duke_walk_sheet_v2.png
Black man, medium warm brown skin. Mustard gold fedora with a dark band, amber aviator glasses, goatee, mustard gold flared suit, rust patterned shirt, brown shoes, a pair of red dice in one hand. Smooth, unhurried walk.

BATCH 5: Coin-Cup Charlie. Save as coin_cup_charlie_walk_sheet_v2.png
Older Black man, rich brown skin. Grey hair, grey moustache, see-through green casino visor, amber glasses, orange, cream and yellow striped polo shirt, khaki trousers, brown shoes, a red cup full of gold coins in one hand. Cheerful, relaxed walk.

BATCH 6: Roulette Rita. Save as roulette_rita_walk_sheet_v2.png
Black woman, golden brown skin. Dark curly hair pinned up with gold clips, gold hoop earrings, cream blouse with rolled sleeves, red and black vest with gold trim, black flared trousers with a red side stripe, red and white sneakers. Quick, confident walk.

BATCH 7: the Tennessee Talkin' host, three separate pictures
Redraw each of the three attached pictures with the same pose, outfit, crop and painted style. Change one thing: the hair. She is an original glamorous country singer with light skin and big, voluminous golden blonde curls, honey-colored shadows and pale highlights. Do not make her look like any real singer or celebrity. Keep her jewelry, hair clips and crown. Leave no red or orange in the hair, including the loose curls behind her neck and arms. Portrait 2:3, at least 1024 x 1536, full body with boots and dress fully visible. Background: one flat solid green, #00FF00.
Save as 01charactermaster_v2.png, 02characterbackwoods_v2.png and 03charactercinderella_v2.png.

Reply "Ready for batch 1" and wait.
```

## Skin tones now in the game

| Tone | Characters |
|---|---|
| Light | Velvet Vanessa, Lucky Larry, Soccer Mom |
| Golden | Lady Starlight, Roulette Rita, Nurse |
| Warm medium | Slick Velvet, Foxy Circuit, Dice-Rolling Duke, Boardwalk Contender |
| Rich brown | DJ Smooth T, Coin-Cup Charlie, Tourist |
| Deep | Captain Thunder, Sailor Sam, Businessman |
