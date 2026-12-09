# MindFuel pipeline

Code and instructions that turn one story into one finished YouTube video for the MindFuel channel, with no outside footage, music or voice.

- `PIPELINE.md` is the procedure every scheduled run follows.
- `setup.sh` installs the tools in a fresh workspace.
- `examples/ukiyoe_lion_rabbit` is the approved Short ("The Lion and the Rabbit", Panchatantra, Ukiyo-e woodblock prints).
- `examples/lightbox_yaksha` is the approved long video ("Yudhishthira and the Yaksha", Mahabharata, paper-cut lightbox).
- `examples/lightbox_lost_horse` is a long video with horses, villagers and three lighting moods cross-faded on one stack ("The Old Man Who Lost His Horse", China); its `narrate.py` uses character voices.
- `examples/lightbox_hanuman_short` is a vertical Short in the lightbox style ("Hanuman and the Mountain", Ramayana); names are spoken from phonemes in its `narrate.py`.
- `examples/lightbox_mountain_man_short` is a real-life Short in the lightbox style ("The Man Who Cut a Mountain", Dashrath Manjhi); one live sheet (the ridge) changes shape over time, three lighting moods cross-fade, and its `narrate.py` combines phoneme names with per-line direction.
- `examples/lightbox_sandals_long` is a long video built shot by shot ("The Sandals on the Throne", Ramayana): `SHOTS` in `main.js` cuts every few seconds with close-ups, lines are found by id instead of by number, three character voices with phoneme names, hook at 0.0 s and a held ending; its `figs.js` has a king, a queen, ministers, a throne, sandals and a parasol.
- `examples/gilded_sinbad_short` is a Gilded Illumination Short built to the newer rules ("Sinbad and the Island That Woke Up", Arabian Nights): hook at 0.0 s with no title card, a `SHOTS` list of camera cuts on one painted world, a whale drawn in its own frame so it can rise, tilt and dive, key-word captions on the vellum scroll, a moral and question plaque and a held ending; its `film.js` has a sailor, a ship, palms, a fire, a tub and splashes. Effects for `score.py`: earshot `sea`, `rumble`, `crack`, `whoosh`, `shimmer`, `wind`, `splash`, `fire`.
- `examples/sunlit_arjuna_short` is a Sunlit Miniature Short with new figures ("Arjuna and the Bird's Eye", Mahabharata): `hero` in `figs.js` draws a white-bearded teacher, Arjuna and princes in any cloth colour; `archer`, `bow` and `arrow` pose a drawn bow; `wbird` is a painted wooden bird. Its `film.js` has thought bubbles and an iris that closes on one detail. Effects for `score.py`: earshot `birds`, `whoosh`, `shimmer`.
- `examples/lightbox_sampati_long` is a long lightbox video with a bird as the lead ("The Vulture With No Wings", Sampati, Ramayana): `bird` in `figs.js` is one paper vulture that perches, climbs, soars, loses its wings (`grow`) and regrows them; `main.js` has a second stack, the SKY, whose clouds scroll so the birds climb; `glowWings` paints burning or new red wings on the glow sheet; the sun is taken off the glow sheet so figures crossing it stay dark. Effects for `score.py`: earshot `wind`, `sea`, `fire`, `flame`, `whoosh`, `slide`, `shimmer`, `wings`, `rumble`.
- `state/log.json` lists what has been made, so stories and voices rotate.

Rebuild an example: `sh setup.sh`, then in its folder `python3 narrate.py`, `node render.mjs events`, `node render.mjs video 0 <duration> picture.mp4`, generate the effects listed in `score.py` with `earshot`, `python3 score.py`, and mux with ffmpeg.
