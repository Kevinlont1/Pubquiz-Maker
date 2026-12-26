# Pubquiz Worker

Een kleine Cloudflare Worker die de quizvragen bij Claude ophaalt. Zo staat je Anthropic API-key nooit in de webpagina. Wie het quizwachtwoord kent, kan rondes laten maken. Meer kan de Worker niet: hij bouwt de vraag aan Claude zelf op en vraagt alleen om quizvragen.

Kosten: Cloudflare Workers is gratis tot 100.000 verzoeken per dag. Je betaalt alleen Claude, naar schatting ongeveer 3 cent per ronde met Sonnet 5.6.

## Eenmalig instellen

Je hebt een gratis account nodig op https://dash.cloudflare.com en Node.js. Doe alles in deze map (`worker/`).

```sh
npm install
npx wrangler login                          # opent je browser om in te loggen bij Cloudflare
npx wrangler deploy                         # zet de Worker online en toont zijn adres (…workers.dev)
npx wrangler secret put ANTHROPIC_API_KEY   # plak je API-key als hij erom vraagt
npx wrangler secret put QUIZ_PASSWORD       # kies het wachtwoord voor je vrienden
```

Zet het adres dat `deploy` toont in `index.html` bij `PROXY_URL`.

## Alleen jouw site toestaan

Staat de quiz eenmaal op GitHub Pages, zet dan in `wrangler.toml` het adres van je site bij `ALLOWED_ORIGINS`, bijvoorbeeld `"https://jouwnaam.github.io"`, en draai `npx wrangler deploy` opnieuw. Dan kunnen andere websites je Worker niet vanuit een browser gebruiken. Het wachtwoord blijft de echte bescherming.

## Lokaal testen

Maak een bestand `.dev.vars` (dat staat in `.gitignore`) met `ANTHROPIC_API_KEY=...` en `QUIZ_PASSWORD=...`, en start de Worker met `npx wrangler dev`.

## Wachtwoord of key wijzigen

Draai het `secret put`-commando opnieuw. Vrienden vullen het nieuwe wachtwoord in via "Wachtwoord vergeten".
