# Nightly Changes — 2026-03-24

## Animazioni implementate

- **Homepage**: staggered entrance (mappa, stats, offerte, missione), progress bar animata, button spring whileHover/whileTap, pulsante offerta con pop animation al sblocco
- **Profile**: count-up animato sui numeri (alberi, punti, streak), stagger sulle card offerte, progress bar rango e sfida giornaliera animate, badge "SBLOCCATA" con spring scale, icona offerta con wiggle
- **Leaderboard**: ogni riga entra slide da destra con stagger incrementale, spinner di caricamento rotante, bottone CTA con spring
- **Tutorial**: stagger scale+fade su ogni step card, accordion con AnimatePresence (altezza 0→auto), freccia ruotante, barre di accuratezza AI animate, tip che entrano da sinistra
- **Submit**: schermata successo con stagger card entrance, badge punti con pop rotation spring, barra salute e barra rango animate, shake sull'errore, bottone submit con pulse durante analisi AI, bottoni azione con spring
- **Mappa**: bottom sheet sostituito con AnimatePresence + spring (era CSS puro), filtri con whileTap, pulsante posizione con pulse durante locating, barra salute nel bottom sheet animata

## Personalizzazione implementata

- **Dark mode**: CSS custom properties completo, init script in layout.tsx (no FOUC), ThemeToggle (sole/luna) in navbar homepage e profilo, rileva prefers-color-scheme al primo accesso, salva in localStorage `3tree_ui_prefs.theme`
- **Accent color**: 4 colori selezionabili nella pagina profilo (Verde, Blu, Viola, Arancio), applica via CSS var `--accent` su tutta l'app, salva in `3tree_ui_prefs.accent`
- **Marker clustering**: leaflet.markercluster attivato sulla mappa, cluster verde con conteggio, spiderfy su click, zoom to bounds
- **Onboarding per nuovi utenti**: 3 tooltip contestuali con spotlight sull'elemento, indicatore step, auto-skip se utente returning (legge `3tree_ui_prefs.onboardingDone`)

## Idee non applicate (in TONIGHT_IDEAS.md)

- Dark mode completa su tutte le classi Tailwind: richiederebbe sostituire ogni `bg-white`, `text-stone-800` ecc. con classi `dark:` — lavoro lungo, meglio farlo per iterazioni

## Cose da rivedere domani

- Testare clustering su dispositivo mobile reale (interazione touch con spiderfy)
- Verificare che il ThemeToggle sincronizzi correttamente con il `data-theme` su html dopo idratazione Next.js
- Le barre CSS `@custom-variant dark` in Tailwind 4 richiedono test: gli override `[data-theme=dark] .bg-white` potrebbero non applicarsi su classi inline con specificity alta

## Commit effettuati

- `6cec507` 🌙 feat: dark mode CSS vars, theme init script, ThemeToggle component
- `25b3245` ✨ animate: homepage — stagger entrance, progress bar, button spring
- `26191b2` ✨ animate: profile — count-up stats, stagger offers, accent color picker
- `0149a65` ✨ animate: leaderboard slide-in, tutorial accordion + stagger
- `68c85fc` ✨ animate: submit — success celebration, points pop, health bar, shake on error
- `aa7f55f` ✨ animate: map — marker clustering, framer-motion bottom sheet, filter buttons
- `a01f5e3` 👋 feat: onboarding tooltips for new users with spotlight effect
