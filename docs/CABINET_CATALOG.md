# Boardwalk Bets Cabinet Catalog

This catalog records the website prototype cabinets and keeps the graphics replaceable. The current symbols and results are implementation placeholders pending the full cabinet production records and mathematical review.

## Seafarer Casino launch floor

| ID | Cabinet | Theme | Core family | Prototype promise | Graphics |
|---|---|---|---|---|---|
| `harbor` | Harbor Lights | Boardwalk waterfront | Americana and service | Match three lights horizontally | `harborLights` manifest slots |
| `starboard` | Starboard Showdown | General sports | General sports | Match three symbols horizontally or diagonally | `starboardShowdown` manifest slots |

All 20 cabinets offer Classic (3×3), Tower (3×5), and Grand Tower (5×5), with dimensions given as columns × rows. Each eligible matching triple scores once, including overlapping triples. Five identical symbols in a Grand Tower row score three horizontal triples. A top-left to bottom-right diagonal pays in Starboard Showdown. Harbor Lights counts horizontal triples. The wild substitutes for any ordinary symbol in a line. Scatter awards count across the board, and cascade cabinets refill once from the committed result.

Base line units are 2, 4, and 8 for one, two, and three lines, plus 2 per line above three. Cabinet, grid, and profile scales account for differences in scoring opportunities. Calibration used 10,000 sampled spins per cabinet, grid, and profile at a ten-credit virtual stake. Bonus choices, tickets, and Free Play are outside the calibrated base return.

## Six family campaign mapping

| Core family | Approved theme direction | Prototype status |
|---|---|---|
| 1 | Americana, service, tall ships | Harbor Lights |
| 2 | NASA and space | Mission Control |
| 3 | AI and technology | Signal & Spark |
| 4 | General sports | Starboard Showdown |
| 5 | Dallas Cowboys | Sunday at Sea |
| 6 | Dolly Parton, country, older stars | Starlight & Song |

Each core cabinet defines five named reveals with a guaranteed credit route and optional choice effects. Effects include Spin Tickets, a wild, a temporary diagonal pattern, and doubled line awards. The committed choices survive reload. The six story chapters use completed-spin milestones, with separate active and default scenes and a guaranteed transmitter reveal.

## Expansion runway

The four additional themes are Internet/social trends, movies/music/TV/games, seaside gardening, and American road trips. The latter two add nature and roadside nostalgia. Fourteen expansion cabinets across the two floors use combinations of vertical and diagonal lines, wandering wilds, scatters, full-line awards, or a single cascade. Their definitions and the core feature records live in `public/src/content.js`.
