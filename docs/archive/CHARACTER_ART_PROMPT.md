# Gemini character art: master prompt and batches

This public copy leaves out the Drive links. Run it from the full copy in Drive: `00-reference-inputs/cast-v2/CHARACTER_ART_PROMPT.md`.

Nine pictures finish the cast: six walking sheets and three blonde host pictures. Everything to attach is already in Drive: reference folders.

## How to run it

1. Open a new Gemini chat that can make images. Paste the **master prompt**. Gemini should answer "Ready".
2. Open the batch's reference folder from the table. Attach every PNG in it, then paste that batch's message. The same message is in the folder as `PASTE_batch_N.txt`.
3. Download the picture at full size. Rename it to the exact file name in the table and save it in that batch's save folder.
4. Go to the next batch. After batch 3, start a new chat and paste the master prompt again, then carry on with the next batch number. Do the same after batch 6. Long chats drift, so do not skip this.
5. Tell Claude "the new art is in". Claude removes the backgrounds, lines up the frames, checks them and installs them.

Attach the files even though the links are in the message. Gemini may not be able to open private Drive pictures or GitHub pictures from a link. Gemini also cannot name your download, which is why step 3 renames it. If you forget, saving it in the right folder is enough.

## Files

| Batch | Who | Attach from | Save as | Save in |
|---|---|---|---|---|
| 1 | Velvet Vanessa | references | `velvet_vanessa_walk_sheet_v2.png` | save folder |
| 2 | Sailor Sam | references | `sailor_sam_walk_sheet_v2.png` | save folder |
| 3 | Lucky Larry | references | `lucky_larry_walk_sheet_v2.png` | save folder |
| 4 | Dice-Rolling Duke | references | `dice_rolling_duke_walk_sheet_v2.png` | save folder |
| 5 | Coin-Cup Charlie | references | `coin_cup_charlie_walk_sheet_v2.png` | save folder |
| 6 | Roulette Rita | references | `roulette_rita_walk_sheet_v2.png` | save folder |
| 7A | Tennessee host, master | references | `01charactermaster_v2.png` | save folder |
| 7B | Tennessee host, backwoods | references | `02characterbackwoods_v2.png` | save folder |
| 7C | Tennessee host, cinderella | references | `03charactercinderella_v2.png` | save folder |

Save folders are in `02-gemini-outputs/masters/cast-v2`. Never save over the older files in `masters`.

## Master prompt (paste first)

```text
You are the character artist for Boardwalk Dynamite, a family-friendly 1970s cruise-ship adventure game. I will send nine batches, one per message. Each batch makes exactly ONE picture.

HOW EACH BATCH WORKS
1. I attach the reference pictures. They are named REF1, REF2 and REF3. The Drive and GitHub links in the message point to the same artwork. Use only the pictures attached to the current batch message. Ignore the references and finished pictures from earlier batches.
2. Look at the attached pictures first. If a reference is not attached and you cannot see it through its link, reply "MISSING: <file name>" and stop. Never guess what a missing picture looks like.
3. Make the one picture.
4. Compare it with the batch's checklist. If something fails, say which item failed and make a corrected picture.
5. Under the picture, write the exact file name on its own line, then "Ready for batch <next>". Stop and wait for me.

WHAT EACH REFERENCE CONTROLS
- REF1 controls who the character is: face, age, hair, clothes, shoes, accessories and props. In batches 1 to 6, ignore its skin color. In batches 7A to 7C, keep its skin color and ignore only its hair color.
- REF2 controls the final color named in the batch: skin color in batches 1 to 6, hair color in batches 7A to 7C. Ignore everything else in it.
- REF3 (batches 1 to 6 only) controls the layout, figure size, drawing style, body proportions and the direction each row faces. Do NOT copy its leg poses: several of its columns repeat and no side view shows the legs passing. Take the leg and arm positions from the walking loop written below. The man in REF3 is a different character. Never copy his face, hair, glasses, moustache or burgundy suit.
- If the written description and REF1 disagree about clothes, follow REF1.

RULES FOR EVERY PICTURE
- Everyone is a fully clothed adult, drawn with warmth and dignity, never as a caricature.
- The cast has many different complexions on purpose. Match the batch's skin color and do not drift toward one shared brown.
- No words, letters, numbers, labels, grid lines, frames, borders, floor shadows, glow around the figure or watermark text. In batches 7A to 7C, keep the small sparkles already on the outfit and jewelry.
- In batches 1 to 6, make a new picture. In batches 7A to 7C, edit REF1 and keep everything the batch does not tell you to change. Never return a reference unchanged, and never place references inside the result.

WALKING SHEET RULES (batches 1 to 6)
- One landscape picture in 4:3 shape, at the largest size you can make.
- Exactly 32 figures: 8 equal columns and 4 equal rows, spread evenly from edge to edge like REF3.
- Row 1 walks toward the viewer. Row 2 faces and walks to the LEFT edge of the picture. Row 3 faces and walks to the RIGHT edge. Row 4 walks away, so only the back is visible.
- Each row is one walking loop. Column 1: one foot forward, heel touching. Column 2: weight drops onto that foot. Column 3: the legs pass each other, feet close together under the body, one knee bent. Column 4: body rises. Columns 5 to 8: the same four steps with the other leg. Column 8 flows back into column 1.
- The legs must clearly change from column to column, and free arms swing opposite the legs.
- Style: crisp pixel art with a dark outline, a large head and a short body, like REF3. Do not use the smooth cartoon style of REF1.
- Draw every figure at the same scale, with the standing foot on the same foot line across the row. The head may move up or down only very slightly with the step. Never make a figure bigger or smaller to show the rise or drop. Center each figure in its cell and leave empty space on every side. Nothing is cut off and nothing crosses into another cell.
- The outfit, hair, hat and props stay the same in all 32 figures. Draw the true back in row 4: no face, no shirt front.
- LEFT always means the character's own left. In row 1 (front) the character's left hand is on the RIGHT side of the figure as I see it, as in REF1. In row 2 the left side is nearest the viewer. In row 3 it is farthest and mostly hidden by the body. In row 4 (back) the left hand is on the LEFT side of the figure as I see it. Props never switch hands, so rows 2 and 3 are not mirror copies.
- Background: one flat solid magenta, #FF00FF, from edge to edge and between the legs and arms. No magenta or hot pink on the character.

Reply only "Ready". I will tell you which batch to run.
```

## Batch 1: Velvet Vanessa

Attach: `B1_REF1_identity_velvet_vanessa.png`, `B1_REF2_skin_tone_velvet_vanessa.png`, `B1_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 1 OF 7: VELVET VANESSA, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B1_REF1_identity_velvet_vanessa.png
- REF2, final skin color: B1_REF2_skin_tone_velvet_vanessa.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-velvet-vanessa.png
- REF3, layout and style only: B1_REF3_walk_layout_slick_velvet.png
DO NOT USE the old velvet_vanessa_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A Black woman, calm and elegant. Large round dark brown afro, large gold hoop earrings and a fine gold necklace. Deep purple long-sleeved jumpsuit with a wide pointed collar trimmed in gold, gold trim on the cuffs, a gold stripe down the outside of each leg and wide flared hems. Wide gold belt with an ornate square buckle. Gold bracelets on both wrists. Gold platform shoes.

SKIN COLOR
Velvet Vanessa has light skin with warm peach-gold undertones. Shadow #7E5747, middle #D98C68, highlight #E69971. Use the same color on the face, neck, arms and hands in every figure.

WALK
Smooth and unhurried, hands relaxed and open. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- The hair is a full round afro in every view, not curls like a wig and not a ponytail.
- She wears no glasses and no jacket.
- The purple is clearly purple, not magenta.

OUTPUT FILE NAME
velvet_vanessa_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 2".
```

## Batch 2: Sailor Sam

Attach: `B2_REF1_identity_sailor_sam.png`, `B2_REF2_skin_tone_sailor_sam.png`, `B2_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 2 OF 7: SAILOR SAM, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B2_REF1_identity_sailor_sam.png
- REF2, final skin color: B2_REF2_skin_tone_sailor_sam.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-sailor-sam.png
- REF3, layout and style only: B2_REF3_walk_layout_slick_velvet.png
DO NOT USE the old sailor_sam_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A strong, broad Black man. White sailor cap with a navy band, short black hair, long sideburns and a thick black moustache. White short-sleeved sailor top with rolled sleeves, a navy sailor collar with white stripes and a navy neckerchief tied in front. Navy flared trousers, dark belt with an oval gold buckle, dark navy shoes. An anchor tattoo on his LEFT forearm.

SKIN COLOR
Sailor Sam has deep dark brown skin. Shadow #5E321F, middle #764228, highlight #8A5233. Use the same color on the face, neck, arms and hands in every figure.

WALK
Steady and solid, shoulders square. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- The cap is on in all 32 figures.
- The square back of the sailor collar shows in row 4.
- The tattoo is only on his left forearm: near side in row 2, hidden or far side in row 3.

OUTPUT FILE NAME
sailor_sam_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 3".
```

## Batch 3: Lucky Larry

Attach: `B3_REF1_identity_lucky_larry.png`, `B3_REF2_skin_tone_lucky_larry.png`, `B3_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 3 OF 7: LUCKY LARRY, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B3_REF1_identity_lucky_larry.png
- REF2, final skin color: B3_REF2_skin_tone_lucky_larry.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-lucky-larry.png
- REF3, layout and style only: B3_REF3_walk_layout_slick_velvet.png
DO NOT USE the old lucky_larry_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A Black man. Short rounded dark afro, sideburns and a neat black moustache. Emerald green suit with wide lapels and flared trousers. Open-collar shirt in a cream, orange and green 1970s pattern, with its wide collar over the jacket. Gold chain, a small gold playing-card pin on his LEFT lapel, brown leather shoes.

SKIN COLOR
Lucky Larry has light brown skin. Shadow #A26B53, middle #D38C69, highlight #E79B70. Use the same color on the face, neck, arms and hands in every figure.

WALK
Hopeful and bouncy, with a little spring in each step. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- He wears NO glasses. REF3 has glasses, so check this in every figure.
- The suit is green in every view, including the back.
- His afro is shorter than the one in REF3.

OUTPUT FILE NAME
lucky_larry_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 4".
```

## Batch 4: Dice-Rolling Duke

Attach: `B4_REF1_identity_dice_rolling_duke.png`, `B4_REF2_skin_tone_dice_rolling_duke.png`, `B4_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 4 OF 7: DICE-ROLLING DUKE, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B4_REF1_identity_dice_rolling_duke.png
- REF2, final skin color: B4_REF2_skin_tone_dice_rolling_duke.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-dice-duke.png
- REF3, layout and style only: B4_REF3_walk_layout_slick_velvet.png
DO NOT USE the old dice_rolling_duke_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A Black man. Mustard gold fedora with a rust patterned band, short dark hair, sideburns and a goatee joined to his moustache. Gold aviator glasses with amber lenses. Mustard gold suit with wide lapels and flared trousers. Open-collar shirt in a rust, orange and cream 1970s pattern. Gold chain, gold watch on his LEFT wrist, brown leather shoes. Two small red dice resting in his LEFT hand.

SKIN COLOR
Dice-Rolling Duke has medium warm brown skin. Shadow #6F3F28, middle #8A5232, highlight #A36540. Use the same color on the face, neck, arms and hands in every figure.

WALK
Smooth and unhurried. His left hand stays at waist height holding the dice while his right arm swings. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- The fedora is on in all 32 figures and its full brim fits inside each cell.
- The dice are in his left hand: near side in row 2, far side in row 3.
- The dice have no readable numbers or letters, only small white dots.

OUTPUT FILE NAME
dice_rolling_duke_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 5".
```

## Batch 5: Coin-Cup Charlie

Attach: `B5_REF1_identity_coin_cup_charlie.png`, `B5_REF2_skin_tone_coin_cup_charlie.png`, `B5_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 5 OF 7: COIN-CUP CHARLIE, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B5_REF1_identity_coin_cup_charlie.png
- REF2, final skin color: B5_REF2_skin_tone_coin_cup_charlie.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-coin-charlie.png
- REF3, layout and style only: B5_REF3_walk_layout_slick_velvet.png
DO NOT USE the old coin_cup_charlie_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A cheerful older Black man in his sixties. Short grey hair, grey sideburns and a grey moustache. Open-top casino visor with a cream band and a glossy green brim. Paint the brim as solid green with a light shine, with no magenta showing through. Gold aviator glasses with amber lenses. Short-sleeved polo shirt with wide orange, gold, brown and cream stripes and a cream collar. Khaki trousers, brown loafers. A red cup with a silver rim, full of gold coins, in his LEFT hand.

SKIN COLOR
Coin-Cup Charlie has rich medium-dark brown skin. Shadow #6A3522, middle #83482B, highlight #8D4F30. Use the same color on the face, neck, arms and hands in every figure.

WALK
Relaxed and happy. His left hand holds the cup upright in front of his chest while his right arm swings. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- The visor is open on top, so his grey hair shows above the band.
- The cup is in his left hand: near side in row 2, far side in row 3, mostly hidden in row 4.
- No coins fall out or float.
- He looks older than the rest of the cast.

OUTPUT FILE NAME
coin_cup_charlie_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 6".
```

## Batch 6: Roulette Rita

Attach: `B6_REF1_identity_roulette_rita.png`, `B6_REF2_skin_tone_roulette_rita.png`, `B6_REF3_walk_layout_slick_velvet.png`

```text
RUN BATCH 6 OF 7: ROULETTE RITA, walking sheet
Follow the master rules. Make one new picture.

REFERENCES (attached)
- REF1, identity and outfit: B6_REF1_identity_roulette_rita.png
- REF2, final skin color: B6_REF2_skin_tone_roulette_rita.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/characters/brawl/brawl-roulette-rita.png
- REF3, layout and style only: B6_REF3_walk_layout_slick_velvet.png
DO NOT USE the old roulette_rita_walk_sheet.png in Drive. It shows a different person.

CHARACTER
A confident Black woman. Dark curly hair pinned up high with a string of gold beads around the base of the bun and a gold hair comb on the LEFT side of her head, above her left ear, with loose curls at the front. Large gold hoop earrings, a fine gold necklace and gold bracelets on both wrists. Cream blouse with rolled sleeves. Fitted red and black vest with gold trim and gold buttons. Black belt with a gold buckle. Black flared trousers with a red stripe down the outside of each leg. Red and white canvas sneakers.

SKIN COLOR
Roulette Rita has golden brown skin. Shadow #86573C, middle #C37B4F, highlight #D9925E. Use the same color on the face, neck, arms and hands in every figure.

WALK
Quick and confident. Hands are relaxed, not the raised fists in REF1.

CHECKLIST BEFORE YOU SHOW ME
- 8 columns, 4 rows, 32 whole figures, nothing cut off or touching.
- Row 1 front, row 2 facing left, row 3 facing right, row 4 back.
- Flat #FF00FF background, with no text and no grid lines.
- She wears NO visor, NO bow tie and NO glasses.
- Her hair is pinned up in every view. The gold comb is on her left side: fully visible in row 2, hidden or only its tip showing in row 3, and at the left edge of the bun in row 4.
- The vest is red and black, not tan.

OUTPUT FILE NAME
roulette_rita_walk_sheet_v2.png

After the picture, write that file name and "Ready for batch 7A".
```

## Batch 7A: Tennessee host, master

Attach: `B7a_REF1_pose_outfit_master.png`, `B7a_REF2_blonde_color_master.png`

```text
RUN BATCH 7A: TENNESSEE TALKIN' HOST, master outfit
Follow the master rules, but not the walking sheet rules. Edit REF1 and change only two things: her hair color and the background.

REFERENCES (attached)
- REF1, pose, face, outfit, crop and painted style: B7a_REF1_pose_outfit_master.png
- REF2, blonde color guide only: B7a_REF2_blonde_color_master.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/themes/tennessee/tennessee-character-master.png
  REF2 is a quick recolor with rough edges. Copy its golden color, not its flaws.

CHARACTER
An original, glamorous country singer with light skin and big, voluminous curled hair. Teal and pink rhinestone western dress with silver fringe, gold belt, silver bracelets, pink and gold cowboy boots, and a silver butterfly clip in her hair.

HAIR
Golden blonde, with honey-colored shadows and pale gold highlights: shadow #8A6426, middle #D9B95E, highlight #FBE7A0. Keep the same hairstyle, size and curls as REF1. Recolor every strand, including the loose curls behind her neck, shoulders and arms and the hair seen through the clip or crown. Her eyebrows become soft light brown.

KEEP THE SAME
Face, smile, light skin, makeup, pose, hands, jewelry, outfit, boots and painted style. She is an original character, so do not make her look like any real singer or celebrity.

BACKGROUND AND SIZE
One flat solid green, #00FF00, from edge to edge, with no floor shadow. Portrait 2:3 shape at the largest size you can make. Her whole body is visible from hair to boots, with empty space on every side and the same placement as REF1. No green light reflects on her.

CHECKLIST BEFORE YOU SHOW ME
- No red, orange or auburn hair anywhere.
- No blonde color spilling onto her face, skin, jewelry or clothes.
- The colors of her clothes have not changed, including the teal parts.
- Both boots, both hands and the whole dress are visible.
- No text.

OUTPUT FILE NAME
01charactermaster_v2.png

After the picture, write that file name and "Ready for batch 7B".
```

## Batch 7B: Tennessee host, backwoods

Attach: `B7b_REF1_pose_outfit_backwoods.png`, `B7b_REF2_blonde_color_backwoods.png`

```text
RUN BATCH 7B: TENNESSEE TALKIN' HOST, backwoods outfit
Follow the master rules, but not the walking sheet rules. Edit REF1 and change only two things: her hair color and the background.

REFERENCES (attached)
- REF1, pose, face, outfit, crop and painted style: B7b_REF1_pose_outfit_backwoods.png
- REF2, blonde color guide only: B7b_REF2_blonde_color_backwoods.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/themes/tennessee/tennessee-character-backwoods.png
  REF2 is a quick recolor with rough edges. Copy its golden color, not its flaws.

CHARACTER
An original, glamorous country singer with light skin and big, voluminous curled hair. Patchwork country dress in teal, pink, cream and blue gingham with lace edges, cream sash, beaded bracelets, tan-brown leather cowboy boots with teal and pink stitched scrollwork, and a pink and teal butterfly clip in her hair.

HAIR
Golden blonde, with honey-colored shadows and pale gold highlights: shadow #8A6426, middle #D9B95E, highlight #FBE7A0. Keep the same hairstyle, size and curls as REF1. Recolor every strand, including the loose curls behind her neck, shoulders and arms and the hair seen through the clip or crown. Her eyebrows become soft light brown.

KEEP THE SAME
Face, smile, light skin, makeup, pose, hands, jewelry, outfit, boots and painted style. She is an original character, so do not make her look like any real singer or celebrity.

BACKGROUND AND SIZE
One flat solid green, #00FF00, from edge to edge, with no floor shadow. Portrait 2:3 shape at the largest size you can make. Her whole body is visible from hair to boots, with empty space on every side and the same placement as REF1. No green light reflects on her.

CHECKLIST BEFORE YOU SHOW ME
- No red, orange or auburn hair anywhere.
- No blonde color spilling onto her face, skin, jewelry or clothes.
- The colors of her clothes have not changed, including the teal parts.
- Both boots, both hands and the whole dress are visible.
- No text.

OUTPUT FILE NAME
02characterbackwoods_v2.png

After the picture, write that file name and "Ready for batch 7C".
```

## Batch 7C: Tennessee host, cinderella

Attach: `B7c_REF1_pose_outfit_cinderella.png`, `B7c_REF2_blonde_color_cinderella.png`

```text
RUN BATCH 7C: TENNESSEE TALKIN' HOST, cinderella outfit
Follow the master rules, but not the walking sheet rules. Edit REF1 and change only two things: her hair color and the background.

REFERENCES (attached)
- REF1, pose, face, outfit, crop and painted style: B7c_REF1_pose_outfit_cinderella.png
- REF2, blonde color guide only: B7c_REF2_blonde_color_cinderella.png
  GitHub: https://raw.githubusercontent.com/firestarterpro/boardwalk-bets/0ed02afa6e6e16adf733e9a74d61b0233e40b04e/public/assets/themes/tennessee/tennessee-character-cinderella.png
  REF2 is a quick recolor with rough edges. Copy its golden color, not its flaws.

CHARACTER
An original, glamorous country singer with light skin and big, voluminous curled hair. Pink and pearl jeweled gown with sheer off-the-shoulder sleeves, butterflies at the waist, a long trailing skirt open at the front, silver glitter cowboy boots with gold scrollwork, and a silver butterfly crown.

HAIR
Golden blonde, with honey-colored shadows and pale gold highlights: shadow #8A6426, middle #D9B95E, highlight #FBE7A0. Keep the same hairstyle, size and curls as REF1. Recolor every strand, including the loose curls behind her neck, shoulders and arms and the hair seen through the clip or crown. Her eyebrows become soft light brown.

KEEP THE SAME
Face, smile, light skin, makeup, pose, hands, jewelry, outfit, boots and painted style. She is an original character, so do not make her look like any real singer or celebrity.

BACKGROUND AND SIZE
One flat solid green, #00FF00, from edge to edge, with no floor shadow. Portrait 2:3 shape at the largest size you can make. Her whole body is visible from hair to boots, with empty space on every side and the same placement as REF1. No green light reflects on her. Keep the sleeves looking light and sheer, but paint them in solid pale pink and white, with no green showing through.

CHECKLIST BEFORE YOU SHOW ME
- No red, orange or auburn hair anywhere.
- No blonde color spilling onto her face, skin, jewelry or clothes.
- The sheer sleeves are painted as solid pale pink and pearl. No green shows through or tints the sleeves, skirt, fringe, crown or jewels.
- Both boots, both hands and the whole dress are visible.
- No text.

OUTPUT FILE NAME
03charactercinderella_v2.png

After the picture, write that file name and "All batches done".
```

## If a picture comes out wrong

Paste one of these in the same chat.

**Wrong number of figures, or figures touching**

```text
Make the same sheet again. Keep the character exactly as is. Fix the layout: exactly 8 columns and 4 rows, 32 whole figures, evenly spaced like REF3, with empty magenta on every side of each figure.
```

**The walk looks frozen**

```text
Make the same sheet again. Keep the character and layout. In every row, make the legs clearly different in each of the 8 columns: heel touch, drop, pass, rise, then the same four with the other leg.
```

**Wrong skin color, or it changes between figures**

```text
Make the same sheet again and change only the skin. Match REF2 and the three skin color codes in the batch message, the same in all 32 figures.
```

**Still wrong after two tries: make one row at a time.** Send this once for each row, changing the row line and the file name ending.

```text
Split mode. For this picture only, ignore the 4:3 shape and the 32-figure rule. Make only ROW 1, facing the viewer. One very wide picture, 21:9 if you can, with exactly 8 whole figures in a single line and nothing above or below them. Space them evenly from edge to edge, one in the center of each of 8 equal columns. Same character, scale, style and 8 walking steps as before. Flat #FF00FF background. File name ending: _row1_front_v2.png
```

| Row line | File name ending | Example |
|---|---|---|
| ROW 1, facing the viewer | `_row1_front_v2.png` | `velvet_vanessa_row1_front_v2.png` |
| ROW 2, facing the LEFT edge | `_row2_left_v2.png` | `velvet_vanessa_row2_left_v2.png` |
| ROW 3, facing the RIGHT edge | `_row3_right_v2.png` | `velvet_vanessa_row3_right_v2.png` |
| ROW 4, seen from behind | `_row4_back_v2.png` | `velvet_vanessa_row4_back_v2.png` |

## Skin tones across the cast

| Tone | Characters |
|---|---|
| Light | Velvet Vanessa, Lucky Larry, Soccer Mom |
| Golden | Lady Starlight, Roulette Rita, Nurse |
| Warm medium | Slick Velvet, Foxy Circuit, Dice-Rolling Duke, Boardwalk Contender |
| Rich brown | DJ Smooth T, Coin-Cup Charlie, Tourist |
| Deep | Captain Thunder, Sailor Sam, Businessman |
