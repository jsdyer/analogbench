# Console Chronicle

By Jeffrey Dyer · [Open the TV cable guide](https://coolcode.ca/consolechronicle/)

<!-- coolcode:guide -->
A North American GameCube DOL-001 takes Nintendo’s component cable from Digital AV Out and stereo sound from Analog AV Out. The DOL-101 dropped the digital socket. Compare them, then switch the TV input to composite to see what both models can use. For an imported Nintendo 64, check the market before assuming that an S-Video cable will work.
<!-- /coolcode:guide -->

## Using the guide

Read the model code on the unit and choose its original market. A serial number is unnecessary. Search tolerates punctuation, spacing and case. For ambiguous results, select the precise label. A shorter code, a family name or a visible feature such as “oval” can help. Choose the TV input by its label and check the market, the cable description and the signal timings.

- [Two GameCubes and one component TV](https://coolcode.ca/consolechronicle/#model=gc-us-001&display=component&compare=gc-us-101) shows why the red audio plug is separate from red Pr. See Nintendo’s [GameCube manual](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/gcn101_manual_english#page=8), printed pp. 8–9.
- [Nintendo 64 and S-Video](https://coolcode.ca/consolechronicle/#model=n64-eu&display=svideo&compare=n64-us) compares a European system with its North American counterpart. The European model number alone cannot confirm this output on every board revision.
- [Wii mini and HDMI](https://coolcode.ca/consolechronicle/#model=wii-201&display=hdmi&compare=wii-001) leads to [Analog Bench](https://coolcode.ca/analogbench/#mode=connect&source=game&output=composite&target=hdmi) with the appropriate video path selected.

Choose an input row in the comparison to see its cable instructions. Swap consoles to inspect the other side. “Link to this setup” is a regular bookmarkable link that preserves both model IDs and the input. Use the print button for an equipment checklist with source links.

## Scope and evidence

The reference edition reviewed on 2026-12-18 covers 45 selected model and market profiles across Nintendo, Sega and Sony. The six display paths are composite, S-Video, component YPbPr, RGB SCART, analogue RF and HDMI. The count refers to distinct profiles, including regional variants. Model numbers and family names identify the hardware. The diagrams illustrate TV input labels without reproducing console art or technical pinouts.

A direct path uses a dedicated cable for the stock machine. The GameCube DOL-010 contains conversion electronics and is counted as the manufacturer’s dedicated component cable. Separate transcoders, active adapters, external RF modulators, internal modifications and aftermarket replacements are outside direct coverage. The matrix reports a revision check for uncertain cases. No direct path in this guide does not exclude every specialised adapter. Matching the socket alone does not establish that the TV supports a particular resolution, refresh rate, colour system or tuner channel. We do not assess power supplies, game region locks or firmware.

[Source definitions and per-profile references](web/config.mjs) combine manufacturer guides with secondary evidence. The selected references appear beside both models. Some wiki pages may ask automated clients for browser verification. Every profile has a separate non-wiki reference.

- Nintendo documents the [Wii variants](https://en-americas-support.nintendo.com/app/answers/detail/a_id/2650), [component restrictions](https://en-americas-support.nintendo.com/app/answers/detail/a_id/2737) and [Wii U TV setup](https://en-americas-support.nintendo.com/app/answers/detail/a_id/1122).
- Sony documents [PS3 video settings](https://manuals.playstation.net/document/en/ps3/3_10/settings/videooutput.html) and [PlayStation 2 component settings](https://www.playstation.com/content/dam/global_pdc/en/corporate/support/manuals/ps2-docs/scph-90004/SCPH-90002CB_PS2_UG_EN.pdf#page=34).
- [ConsoleMods contributors](https://consolemods.org/) document hardware revisions, cables and regional exceptions. [RetroRGB](https://www.retrorgb.com/getting-started-with-the-nintendo-64.html) explains the Nintendo 64 exception. HD Retrovision publishes [Sega](https://www.hdretrovision.com/genesis/), [Nintendo](https://www.hdretrovision.com/snes) and [other model charts](https://www.hdretrovision.com/other-consoles) plus [240p display considerations](https://www.hdretrovision.com/240p). Product compatibility lists corroborate exact model codes. A vendor’s converter does not establish native component support.

## Privacy

The guide uses static browser modules. Search strings stay in the tab and never enter setup links. No account, uploads, storage, external lookups or API keys are required. Setup links encode only reviewed IDs in the URL fragment. Source links open the relevant publisher when followed. CoolCode’s standard aggregate visit counter receives the public tool ID.

## Expand or customize

Edit [web/config.mjs](web/config.mjs). For example, include a new button in the examples list using `['Compare Saturn cables','saturn-mk-80000','rgb','saturn-mk-80200-50']`. The four items are the button text, first model ID, TV input and second model ID. Change the corresponding fields of `defaults` to update the opening comparison.

To add a model, confirm its exact market code and factory outputs, add named links in `sources` and register it using `add`. Provide a stable unique ID, family, name, full model label, region key, socket names, space-separated path keys, physical clue and source keys. Include a non-wiki reference first. Optional properties include `mono`, `dualMono`, `conditional`, `era` and `keywords`. For a new family review cable instructions in [web/model.mjs](web/model.mjs), add a regional and unsupported-input regression and recheck Analog Bench handoffs. Preserve existing IDs to keep previously shared links usable. Update the review date and documentation only after a source review. The catalogue and matrix derive their sizes and choices from the current profiles. No scheduled ingestion or data refresh is needed.

## Test and publish

Use Python 3.12 or newer and Node 24. The offline build uses the Python standard library. Chromium and Playwright are test dependencies.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Set `CHROMIUM_PATH` to use an existing executable. Verify the example, regional exception, printable sheet and source links on desktop and mobile. Commit the reviewed source and tests, excluding generated output. Push to `main` with the GitHub noreply identity. The Pages workflow runs tests, builds and deploys. Confirm the public guide loads at its project path. Follow the [CoolCode release checklist](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) to synchronize the manifest and guide, register the curated reference, validate the inventory and verify the deployed catalogue, visitor registry and sitemap.
