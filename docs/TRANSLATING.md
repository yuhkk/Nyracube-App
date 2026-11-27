# Translation architecture

One APK contains German and English. Settings offers **System default**, **Deutsch** and **English**. The selected choice is stored in the existing learning-settings record. Changing language flushes the timer store, reloads the view and returns to settings; switching during an active timed attempt is blocked.

German source assets live under `web/`. `locales/en.json` contains reviewed German-to-English message/fragment pairs. `node scripts/build_locales.cjs` parses JavaScript with the bundled Acorn 8.15.0 and translates only source string literals and template fragments, producing `web/en`. There is no `eval`, remote translation service, DOM translation overlay or translation of user-entered names/notes. English is generated from the same behaviour and cube model.

`web/locale.js` resolves the language and provides natural notation-direction wording. `web/loader.js` loads the selected local assets in their existing order. All languages keep the same app origin, IndexedDB, storage keys, cube algorithms and audio.

Video metadata titles/authors remain in their original language. Section descriptions, language badges, bookmark controls and player messages are localised. Both German and English videos remain available regardless of the UI language. Videos retain their separate, bridge-free WebView.

To edit translations:

1. Edit German UI text or `locales/en.json`.
2. Regenerate assets with `node scripts/build_locales.cjs`.
3. Review changed English fragments; source-fragment translation requires care with interpolation and markup.
4. Run `node tests/locales.test.cjs` plus model checks. Review small screens and large text.
5. Commit both the source/catalogue change and generated English assets.

Custom names and notes already stored by a user are intentionally left as entered. Legal licence texts and original video titles are not machine-translated.
