# Idee per prossime notti

## Dark mode completa con Tailwind 4
Sostituire tutte le classi hardcoded (`bg-white`, `text-stone-800`, `bg-stone-50` ecc.) con varianti `dark:` di Tailwind 4.
Richiede `@custom-variant dark` in globals.css e refactor sistematico di tutti i componenti.
Stimato: 2-3h di lavoro.

## PWA manifest + icone
Il layout.tsx referenzia `/manifest.json` e `/icon-192.png` ma questi file non esistono nella cartella public.
Generare le icone e creare il manifest per abilitare "Aggiungi alla schermata home" su mobile.

## Photo upload su Supabase Storage
Attualmente `photo_url` viene salvato come stringa vuota nel DB. Implementare upload reale:
- Crea bucket `tree-photos` su Supabase
- In `/api/submit/route.ts` fare upload della foto e salvare l'URL pubblico
- Mostrare la foto reale nella mappa e nelle card admin

## Scroll-triggered animations
Aggiungere `useInView` di framer-motion per animare elementi quando entrano nel viewport.
Utile soprattutto sulla homepage che ha contenuto lungo.

## Animazione numero cluster sulla mappa
Quando si cambia filtro e il numero nei cluster cambia, fare una piccola animazione count-change.

## Toast di successo global
Creare un sistema di toast leggero per conferme/errori globali invece di errori inline per ogni pagina.
