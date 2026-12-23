# Stageshow kit (vendored subset)

The Stage, Window, Facepile and Avatar parts, with what they import, copied
from the stageshow skill's `kit/` (https://github.com/benjitaylor/skills,
MIT, see `LICENSE`). Nothing in the app uses it now: the logged-out home
hero demo that did was replaced by the sign-in card on the canvas.

Only the files that demo reaches are kept; the rest of the kit (phones,
messages, charts, brand marks, and so on) is not vendored. To use more of
it, copy the file and what it imports from the upstream `kit/`.
