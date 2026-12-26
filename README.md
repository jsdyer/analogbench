# Analog Bench

[Open Analog Bench](https://coolcode.ca/analogbench/) · By Jeffrey Dyer

Check a home video recording against a camcorder or deck. Plan how a working player or retro console connects to a television or computer. This browser tool works from a local reference with no API keys or installation.

<!-- coolcode:guide -->
A Hi8 cassette can fit a Sony DCR-TRV280 even though that player only reads Digital8 recordings. Try a Hi8 camcorder instead, then choose TV & capture to check the outputs on the working player.
For a retro console, compare the Wii mini with the original Wii and follow the composite output to an HDMI television.
<!-- /coolcode:guide -->

## Console model guide

[Console Chronicle](https://coolcode.ca/analogbench/consolechronicle/) lives in `merged/consolechronicle/`, imported from [the original snapshot](https://github.com/jsdyer/consolechronicle/tree/2f06a7c766f7dd10ee65ffa4f9c87da435af51b7). The release is built offline from this repository. The old address redirects to the same guide and keeps model, input and comparison fragments. Console traffic keeps the original counter ID.

Choose **Console models** or try the Wii mini example under **TV & capture**. Match the model number and region, check the manual citations and follow the signal to the cable planner. The cable planner uses only the selected output and HDMI target. Connector shape alone cannot establish compatibility.

Edit profiles and citations in `merged/consolechronicle/web/config.mjs`. Run the tests in that directory's parent with `node --test tests/*.test.mjs` and `python3 -m unittest discover -s tests`. Run the main build and browser checks from the repository root. The shared Pages workflow publishes both experiences.

## Using the two checks

- [Tape playback](https://coolcode.ca/analogbench/#mode=tapes&recording=vhsc&player=vhs) starts from the recording format. A compact VHS-C tape needs an adapter in a full-size VHS deck. An 8 mm recording cannot use that adapter. A Sony model outside the documented exception list still needs manual verification for analogue playback. A basic format match assumes a sound player, a compatible TV standard, speed and recording mode.
- [Compare shell sizes](https://coolcode.ca/analogbench/#sizes) with a ruler in millimetres. A 95 by 63 mm face suggests an 8 mm shell and leaves the recording format undecided. Shell dimensions are from Technical Bulletin 31 and the Museum of Obsolete Media ([Video8](https://obsoletemedia.org/video8/), [Digital8](https://obsoletemedia.org/digital8/) and [MiniDV](https://obsoletemedia.org/minidv/)). The 3 mm allowance per edge is a guide choice for approximate ruler readings. Measurements stay out of copied links.
- [TV & capture](https://coolcode.ca/analogbench/#mode=connect&source=game&output=composite&target=hdmi) starts with the signal at the end of a cable. Composite video needs active conversion before an HDMI input. A computer requires appropriate capture hardware and software. The tool names example paths, draws the selected connectors and links the relevant sources.
- The two checks are independent. After a playback match, the connection shortcut asks for the actual output. The planner cannot infer outputs from a cassette family. For a multi-format deck, choose the specific transport. MiniDV here means standard DV, excluding HDV.
- Print the active setup or copy a link. Selections are held in memory. The link contains only known menu values in a URL fragment. No entered data goes to a lookup service or persistent storage. The shared site counter collects aggregate opens on CoolCode. External source links open only when followed.

## Sources and limits

Reviewed 18 December 2026. This date describes a manual reference review. The linked equipment examples reflect their individual manuals, not a current inventory, rating or recommendation.

- [Sony tape playback](https://www.sony.com/electronics/support/camcorders-tape-camcorders/dcr-trv120/articles/00032341), [Digital8 exceptions](https://www.sony.com/electronics/support/cameras-camcorders-camcorders-and-video-cameras/articles/00026519) and [8 mm in VHS](https://www.sony.com/electronics/support/home-video-other-home-video-products/sl-20/articles/00025327).
- [Canadian Conservation Institute Technical Bulletin 31](https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/technical-bulletins/digitization-vhs-video-tapes.html), [JVC cassette adapters, p. 16](https://resources.jvc.com/Resources/00/00/98/LYT0880-001A.pdf#page=16) and [SQPB limits](https://support.jvc.com/consumer/products/glossary.jsp?gId=28). Avoid playing damaged or mouldy tapes.
- [Nintendo component wiring](https://en-americas-support.nintendo.com/app/answers/detail/a_id/2737), [Sony DV transfers](https://www.sony.com/electronics/support/camcorders-and-video-cameras-tape-camcorders/dcr-pc115/articles/00028223), plus the remaining connector, converter and capture references in [web/config.mjs](web/config.mjs). The page displays links specific to the active result.

## Expand or customize

Change `web/config.mjs`. To add a confirmed model, enter its manual under `references`, then add a key to `players` using the exact model label, a group, and an array of recording IDs under `plays`. Use `verify` for combinations that require more evidence. For example, use the following pattern in a local test with a documented manual and replace the placeholder values before publication.

```js
testdeck: {label:'Example DV deck', group:'DV', plays:['minidv'], manual:'testdeck'},
```

Use `full` only for a full-size VHS deck. A compact cassette only belongs in that deck through a compatible adapter. Use `sqpb` for a verified quasi-playback model. Keep the named Digital8 exceptions tied to Sony’s explicit list. Expand the arrays `examples` and `setups` with existing keys to add presets. The first entry in each supplies the default. Update the static first answer in `web/index.html` as well if changing the starting tape example.

Change `shells` to add verified outside measurements in millimetres (long edge, short edge, thickness). Only the two face dimensions are matched. Adjust `toleranceMm` to change the manual measurement allowance. For a new output signal, define its labelled sockets and source IDs under `outputs`, implement and test its routing in `web/model.mjs`, then check its diagram in `web/style.css`. Review the evidence before changing `reviewed`, the static date and this README. There is no scheduled refresh, external collector, paid integration or archive of observations. An editorial change takes effect on the next normal publication.

## Test and publish

From this repository, use Node 24 and Python 3.12 or later. The static build and unit tests use only the standard libraries.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Inspect the built site on a phone and desktop. Set Pages to GitHub Actions. Push reviewed source to main to run **Browser tool · Check and publish** or invoke its manual dispatch on main. Pull requests preview only. Leave dist untracked. Verify the public URL, example links, search, sources and printed setup. Follow the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) to register the verified site and sync its guide and reference coverage. Public pages retain the shared navigation, applied after the generators.
