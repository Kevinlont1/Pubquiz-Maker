# 🏝️ Pubquiz Eilanden

Een pubquiz voor een weekendje weg met vrienden. Je kiest een paar thema's (de "eilanden") en Claude maakt per eiland 10 vragen. Daarna vaar je op een kaart van eiland naar eiland.

## Starten

Open `index.html` in je browser. Je hoeft niets te installeren.

1. Vul de teams, de eilanden en de moeilijkheid in. Je kunt ook eigen thema's toevoegen, bijvoorbeeld "Harry Potter".
2. Vul je Anthropic API-key in. Die maak je aan op https://console.anthropic.com.
3. Klik op **Maak de quiz**. De eilanden worden tegelijk gemaakt, wat ongeveer een minuut duurt.

## Spelen

- Klik op een eiland. Je ziet eerst de 10 vragen; teams schrijven hun antwoorden op papier.
- Daarna onthul je de antwoorden één voor één, met een leuk weetje erbij, en vul je de punten per team in.
- Elk team mag één keer een 🃏 **joker** inzetten. Het eiland waarop een team de joker gebruikt, telt voor dat team dubbel.
- Als alle eilanden gespeeld zijn, zie je de uitslag met een podium.
- Met de pijltjestoetsen of de spatiebalk ga je naar de volgende vraag.
- Speel je zelf ook mee? Spiek dan niet: het antwoord staat onder elke vraag, maar is vervaagd tot je er met de muis overheen gaat.

## Tips voor het weekend

- **Maak de quiz thuis van tevoren.** Je hebt alleen internet nodig om vragen te genereren; spelen werkt offline.
- De voortgang wordt automatisch in de browser bewaard. Met **💾 Opslaan** download je de quiz als `.json`-bestand, en met **📂 Quiz openen** laad je dat bestand op een ander apparaat.
- Een eiland mislukt? Klik erop om het opnieuw te proberen.

## Technisch

- Alles zit in één bestand (`index.html`). De Anthropic SDK wordt alleen geladen op het moment dat je vragen genereert.
- Model: `claude-opus-5-6`, met structured outputs zodat elk eiland precies goed opgebouwde vragen krijgt. Server-side fallbacks staan aan: weigert het model een thema, dan probeert de API het automatisch met een ander model.
- De API-key staat alleen in de `localStorage` van jouw browser en wordt alleen naar Anthropic gestuurd. Gebruik deze pagina dus alleen op je eigen apparaat en zet hem niet online met je key erin.
