# MindFuel pipeline: how one run makes one video

Channel: MindFuel (YouTube @mindfuelcentral). English only. Inspirational short stories with a moral.
The owner is non-technical and reads on a phone. He reviews every video; nothing is published without his yes for that video.

## Weekly plan (Asia/Kolkata)

| Day | Format |
|---|---|
| Mon, Wed, Fri | Long video, 1920x1080, about 3 to 4 minutes (380 to 520 spoken words) |
| Tue, Thu, Sat, Sun | Short, 1080x1920, 25 to 35 seconds (60 to 85 spoken words) |

The owner added Sunday on 2026-12-06: a video is made every day of the week.

## Choices that are fixed

- **Style by source**
  - Panchatantra and other animal fables: **Ukiyo-e** woodblock prints (`examples/ukiyoe_tortoise_short` is the current template: hook at 0.0 s, directed voices, big captions with key words, top label, soft landing; `examples/ukiyoe_lion_rabbit` is the first, older layout).
  - Ramayana: **Paper-cut Lightbox** silhouettes (`examples/lightbox_hanuman_short`, `examples/lightbox_yaksha` for the long layout; the owner chose on 2026-12-04 to keep the Ramayana in this dark lightbox look). Revered figures only as respectful silhouettes, never comic. Apply the Big figures rule here too: larger silhouettes and close-ups, with moonlight, lamplight or dawn to keep the frame from going dim.
  - Arabian Nights (One Thousand and One Nights): **Gilded Illumination** miniatures (`examples/gilded_jinni_short`, approved by the owner 2026-12-01; `examples/gilded_olive_short` has a court scene, a child, a kneeling figure and a jar that holds coins under olives). Flat pigment with ink outlines on an ultramarine night; gold leaf (`leaf`) that shines only when a light inside the picture crosses it (`lightsAt`); captions on the vellum scroll; 30 fps. The engine is 2D and renders about 4 frames a second. Its effects are made with earshot (`sea`, `rumble`, `crack`, `clang`) plus the shared `wind`, `whoosh`, `shimmer`.
  - Mahabharata, and Krishna, Shiva and Vishnu stories from the Puranas: **Sunlit Miniature** (`examples/sunlit_sudama_short`; the owner approved the test on 2026-12-04 and moved the Mahabharata to this style). For a long video keep the same figures and shot rhythm on a 1920x1080 canvas. `examples/sunlit_mongoose_long` is the long template. `examples/sunlit_savitri_long` adds Yama with a golden noose, a figure lying down, a forest, a night hut and an evening road. Flat bright pigment with ink outlines and gold leaf (the Gilded engine in daylight), figures with faces (`figs.js`: `person`, `bundle`, `palace`, `hut`, `tree`), a new shot every 2 to 3 seconds (`SHOTS` in `film.js`: each shot function draws one frame and returns its camera), bold rounded captions. Revered figures are drawn dignified and serene, never comic, in our own designs.
  - The owner wants to keep trying new animation styles: the list above will grow, and a new style is used in runs only after the owner has approved a test in it.
  - Folk tales from around the world: **Ukiyo-e** when the tale is carried by animals, **Paper-cut Lightbox** when it is carried by people.
  - Real-life stories: **Paper-cut Lightbox** (`examples/lightbox_forest_man_short` is the current Short template: shot-based, bright, with plants and animals; `examples/lightbox_coat_short` adds character voices, robed figures and a feast, and is built with `python3 build.py`). Festival specials may use Gilded Illumination.
- **Narrator**: Kokoro `af_bella` and `bm_fable`, alternating video by video (`state/log.json` -> `next_voice`).
- **Character voices** (the owner approved this on 2026-12-01): lines a character speaks, in quotes, are voiced by a different Kokoro voice through the `voice` key of the direction dict. The narrator still tells everything else.
  - Cast by the character: deep and slow for kings, spirits, demons and big animals (`am_onyx`, `bm_george`, `am_fenrir`, with `lift` .90 to .95); plain and steady for a hero (`am_michael`, `bm_daniel`, `af_sarah`, `bf_emma`); light and quick for small or clever characters and children (`am_puck`, `af_nicole`, `bf_lily`, with `lift` 1.04 to 1.08).
  - Match the character's gender. Never give a character the narrator's voice of that video. At most three character voices in a video, and each character keeps one voice throughout.
  - Revered figures speak rarely, slowly and with dignity; never a comic or sneering voice for them.
  - Captions show the spoken words in quotation marks so viewers know who is talking.
- **Puranic stories** (added by the owner 2026-12-03, with the channel @MotaToons07 as a reference for the kind of story only): stories of Krishna (Bhagavata Purana), Shiva and Vishnu from the Puranas, told in the Sunlit Miniature style (see Style by source). Each must carry a clear moral. They share the weekly epic slots with the Ramayana and Mahabharata. Take each story from its traditional source; never copy that channel's wording, titles or pictures.
- **When the owner shares a YouTube channel** (standing instruction, 2026-12-04): in any session, analyse it with the youtube-agent-skill and add it to the reference file: `python3 tools/research.py --add HANDLE "why the owner shared it"` (handle without @). That adds it to `state/references.json` and refreshes `VIRAL_REFERENCE.md`; commit and push both, then tell the owner the channel's top outliers and the patterns in them. If the owner said what the channel is a reference for (stories, look, titles), record that as the "why" and, when it is a new story source or style, update the lists above as well.
- **Rotation of sources**: do not repeat a source two days running; over a week aim for one each of Panchatantra or another animal fable, Mahabharata, Ramayana, Arabian Nights, a folk tale from another part of the world, and a real-life story. Spread the folk tales across regions (Africa, East Asia, Europe, the Americas, the Middle East, the Pacific) rather than returning to one. The folk-tale slot also covers old teaching stories: Zen monk tales, Sufi tales (Mulla Nasruddin), Taoist parables (the farmer and his horse), the Buddha's parables and Jataka tales, and Indian village tales (Tenali Rama, Birbal). Style follows the same rule: animals -> Ukiyo-e, people -> Lightbox. The owner pointed to the channel @spiritualstoriees as a reference for the kind of story only: take the old tale from its traditional source and write our own script; never copy that channel's wording, titles or pictures.
- **Family-friendly only**: the owner asked for decent tales. Skip stories that turn on sex, adultery, torture or graphic killing, and tell any death plainly and briefly. Many Arabian Nights tales fail this test; choose the ones that pass (for example the Fisherman and the Jinni, Sinbad's voyages, the Ebony Horse) and leave out the frame story's violence.
- **Tell the old tale, not a modern version**: work from the traditional story and name where it comes from (people, region or collection). Do not borrow names, scenes, songs or character designs from films, cartoons or modern retellings, and do not copy a translator's wording. For living traditions, tell the story respectfully and say whose it is; skip sacred or restricted stories.
- **Holding the viewer** (set by the owner 2026-12-03, after the first Short's retention graph showed a quarter of viewers leaving between seconds 4 and 15 and almost none after that). These rules apply to every video and override anything looser below:
  - *Open on the hook.* The narrator speaks at 0.0 s over a bright picture that is already moving. No fade from black and no title card before the hook; the title slip may sit small in a corner while the hook plays.
  - *Tighten the setup.* The first turn of the story (the moment the trouble starts) lands within 10 seconds. In those 10 seconds the picture changes every 2 to 3 seconds: a new shot, a new figure, or a clear camera move. Cut every setup sentence the turn does not need.
  - *Shorts are 25 to 35 seconds.* If the tale cannot be told in that, pick a simpler tale or tell one episode of it; do not speed the voice up to fit.
  - *Land the ending* (the owner, 2026-12-03: "the ending feels as if it is cut short; make sure the endings are smooth"). This replaces the earlier looping rule. Every video ends on a finished thought: the last spoken line is a complete sentence, then the picture holds for 1.5 to 2 seconds while one full chord rings out, the sound fades over the last .7 s and the picture eases to a soft colour over the last .5 s. Never end on a half sentence, a hard cut, or a voice still speaking in the last second. Count this landing inside the 25 to 35 seconds.
  - *Big figures.* The main figure is at least a third of the frame's height in every shot, and the hook, the turn and the ending each have a close-up where a face or the key object fills half the frame. Prefer bright scenes (day, dawn, lamplight, gold) to dark ones: dark, small pictures get swiped past in the feed.
  - *Close with a question.* After the moral, one short question the viewer can answer in a word or a line, spoken and shown on the moral card; put the same question as the first line of the description. On Shorts the moral and the question together take 4 seconds at most. The question is the invitation to comment; a spoken "like if you agree" is allowed only if it fits inside those 4 seconds.
- **Constant identity**: a title slip near the start, the red "M" seal (Ukiyo-e) or paper strips (Lightbox), an original plucked-string score, a closing moral card.
- Never use other people's footage, music, images or voices. Everything is drawn, scored and voiced in code.

## Steps of a run

1. `sh setup.sh` (installs tools; prints LEMO, KOKORO_DIR, YTSKILL). Export those three.
2. Read `state/log.json`. Pick today's format from the weekday (Asia/Kolkata), the next voice, and a story **not in the log**.
   - **Viral reference, every run** (owner, 2026-12-04): before picking, run `python3 tools/research.py`. It reads the public listings of every channel in `state/references.json` (the channels the owner has shared), ranks the videos with the youtube-agent-skill's `yt-viral` tool (views against the channel's own median, plus the hook formula of each title) and rewrites `VIRAL_REFERENCE.md` at the top of the repo; it skips the download if the file is under 20 hours old, and keeps the last file if YouTube cannot be read. Commit the refreshed `VIRAL_REFERENCE.md` and `state/research.json`. Then read sections 2 and 4 of `VIRAL_REFERENCE.md` before choosing and titling, and name in the run's summary which viral pattern today's video follows:
     - Prefer the *kind* of story that is travelling (in the first reading: little-known characters and episodes, one impossible act, a sharp reversal) from our own sources and rotation.
     - Shape hooks and titles like the outliers: a person and an impossible act ("The Sage Who Drank the Entire Ocean"), an extreme then a reversal ("He Starved for 48 Days... Then Gave Away His Food"), or a why-question with a shock in it. A number helps. Still score them with `hookscore.py` and `title.py`.
     - Never copy a title, a script, a picture or a character design from a reference channel, and never tell the same episode in the same week one of them posted it. The research is a compass, not a source.
3. **Check the story** with a web search before scripting: epics against a named book or parva and at least two tellings; real-life stories against at least two reliable sources. Keep to well-known tellings. If the facts do not hold up, pick another story.
4. **Script** (read the narration rules in step 5 first: the script is where the emotion starts) with the youtube-agent-skill (`$YTSKILL/skills/yt-script`, `yt-package`, `yt-seo`, `yt-chapters`): five hooks scored with `hookscore.py`, keep the best; ten titles through `title.py`, keep the best; description (first two lines carry the search words, then the source, then about three hashtags); a short tag list; chapters for long videos. Skip the skill's "ship it or change it" stops. Never invent a number or a quote.
5. **Narrate** with `narrate.py` in the example folder (it uses `tools/voice.py`): one line per sentence, phonetic respelling for Sanskrit and other unfamiliar names in the spoken text only, captions keep the real spelling. It writes `meta.json` with the timing of every line; the picture is timed from it.
   **The owner found flat narration dull. Every story must be told with feeling and some drama:**
   - *Write for the ear.* Short sentences. A question the listener wants answered. Characters speak in their own words, in quotes, not in summary. One clear turn where everything changes, and a beat of silence before it. Cut any sentence that only explains.
   - *Punctuate for the voice.* Exclamation marks for shouts, ellipses for hesitation, a full stop to make a single word land ("Clear. Still. Silent."). A word in capitals is stressed.
   - *Direct every line* with the direction dict: slow and low for reveals and grief (`speed` .85 to .93, `lift` .94 to .98), quick for action (`speed` 1.06 to 1.12), louder and wider for a character's speech (`gain` 1.1, `drama` 1.45 to 1.5), calm narration at `drama` 1.3 to 1.35. Never the same settings for a whole scene.
   - *Use silence.* `gap` of .9 to 1.2 seconds before and after the turn, .3 to .45 inside running action.
   - *Let the sound follow.* The score drops out before the turn and comes back after it; a threat gets a low string, a rescue gets a rising run.
   - Keep `drama` at or below 1.5: beyond that the voice starts to sound artificial. You cannot hear the result, so say that when you deliver.
6. **Draw** by copying the matching example folder to `work/<date>-<slug>/` and rewriting the story parts:
   - Ukiyo-e: `views.js` (sheets as colour blocks plus a key block), `figs.js` (flat figures), `main.js` (timeline, camera, live figures, captions). Engine `print.js` is from lemo-opuscar (MIT); read `$LEMO/styles/ukiyoe/STYLE.md` and keep its rules.
   - Lightbox: `main.js` (stacks of five paper layers, ladders, cast, choreography), `figs.js` (jointed silhouettes). Engine `box.js` is ours, a fast 2D rendition; read `$LEMO/styles/paper-lantern/STYLE.md` and keep its rules.
   - Shorts are vertical: keep figures and captions above y = 1540 (the app covers the bottom).
   - **Large captions** (asked for by the owner 2026-12-03, so they read easily on a phone): double the size of the first videos. Shorts 100 to 104 px (15 to 16 characters a line, so two to four words at a time, one line); long videos 88 px (up to 34 characters a line). Never shrink the type to fit a line: split the line instead. On Shorts the caption band now sits at about y = 1370 to 1540, so keep faces and the main action above y = 1360.
   - **Key words and a top label** (owner, 2026-12-03, after the reference channel @MotaToons07): captions show two to four words at a time with the key word of the phrase in a highlight colour. Mark it in the caption text as `*word*` (one or two per sentence: the noun or verb that carries the meaning); `tools/captions.js` (copy it into the project folder; the examples already load it) splits, times and draws them (`capCues`, `capDraw`). Every Short also carries a one or two word label at the top for its whole length (`LABEL` in each template, drawn by `topLabel` at y = 190): a name or a hook word in capitals, such as HANUMAN, 22 YEARS, THE JINNI. The label replaces the title card.
   - Render a few stills first (`node render.mjs stills <t>...`) and look at them. Fix what is cut off, piled up or unreadable before the full render.
7. **Render**: `node render.mjs events`, then `node render.mjs video <t0> <t1> out.mp4` (two halves in parallel for long videos, then concat with `-c copy`).
8. **Sound**: effects with `earshot make "..." -o file.wav` (read its first line: if it says it makes no such thing or picked something else, synthesize or drop that effect). Score and mix with `score.py` (plucked strings from `$LEMO/core/audio/pluck.py`; voice about 14 dB over the music, music ducked 8 dB under speech). Mux with `loudnorm=I=-14:TP=-1.2`.
9. **Thumbnail**: long videos get a 1280x720 image (`thumb.mjs` renders a clean frame; add two or three words that do not repeat the title). Shorts: the opening sheet is the cover.
10. **Check**: frames across the whole film, duration, loudness (about -14 LUFS), captions match the narration. You cannot hear: say so, and name any word that may be mispronounced.
11. **Upload as a private draft and deliver for review**: follow the Publishing section below, then send the video file (and thumbnail) to the owner with a short message: the private YouTube link, title, description, tags, chapters, what to listen for. Short lines, plain words.
12. **Record**: append the video to `state/log.json`, flip `next_voice`, commit and push to this repository (`work/` is ignored; add the new project's source files under `examples/` only if they improve on the templates).

## Publishing

The owner agreed on 2026-12-01 that **each run uploads its finished video to the channel as a private draft**, so the copy he reviews is the copy that gets published. Nothing is public until he says so.

In the run, after the checks pass:

1. Confirm Zapier's YouTube connection reports the MindFuel channel (id UCuLmMk_VMymFUsafb5QrTUw) with the "Find Channel" action. If it reports anything else, do not upload; tell him.
2. Zapier needs the file at a public web address. Commit the video to the `media` branch of this repository (a separate branch that holds only staged files), push, and check that `https://raw.githubusercontent.com/yajujain/mindfuel/media/<file>` returns 200 with the right size.
3. Run Zapier's YouTube "Upload Video" action with that address as `video`, the title, description and tags, `privacy_status: private`, `made_for_kids: false`, `notify_subscribers: false`. For long videos also pass the thumbnail.
4. Remove the file from the `media` branch again and push, so unpublished videos do not sit at a public address.
5. Send him the video file, the private YouTube link, and the title and description, and record the YouTube id in `state/log.json`.

**Only private uploads happen without asking.** Making a video public or unlisted needs his yes for that specific video. He can switch it himself in the YouTube app, or tell Claude; Zapier cannot change the visibility of an existing video, so a video he asks Claude to publish is uploaded again as public from the saved source and the private draft is left for him to delete. Remind him to review the "altered or synthetic content" setting, which Zapier cannot set.

If the upload fails (file too large, Zapier's monthly task limit, connection lost), still send him the video file and say plainly that the private draft was not created and why.

## Credits and licences

- Drawing engine and audio tools: lemo-opuscar by Lemomo (LemoLab), code under MIT. `examples/ukiyoe_lion_rabbit/print.js` and both `lib.js` files are adapted from it.
- Script tools: youtube-agent-skill (MIT). Sound effects: earshot (MIT). Voice: Kokoro-82M via kokoro-onnx (Apache-2.0).
