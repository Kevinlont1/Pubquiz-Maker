# 🍻 Maak jouw pubquiz

Een pubquiz voor een weekendje weg met vrienden, of gewoon voor jezelf. Je kiest een paar thema's, en Claude maakt voor elk thema een ronde van 10 vragen. Daarna speel je de quiz ronde voor ronde.

## Starten

De quiz draait als artifact op claude.ai: https://claude.ai/artifact/BRcLF1BHHtrKMwxNKTwPfT

Je hebt geen API-key nodig: de vragen worden gemaakt met je eigen Claude-account en gaan van je abonnementslimieten af. Elke ronde is één vraag aan Claude, op het standaardmodel.

1. Klik op **Begin** en loop de drie stappen door. Kies of je in teams speelt of solo (ieder voor zich, of helemaal alleen). Vul daarna de teams of spelers, de thema's en de moeilijkheid in. Je kunt ook eigen thema's toevoegen, bijvoorbeeld "Harry Potter".
2. Klik op **Maak de quiz**. De eerste keer vraagt claude.ai of de pagina Claude mag gebruiken; kies **Toestaan**.
3. De rondes worden twee tegelijk gemaakt. Laat de pagina open tot ze klaar zijn.

## Spelen

- Klik in het overzicht op een ronde. Je ziet eerst de 10 vragen; teams schrijven hun antwoorden op papier.
- Daarna onthul je de antwoorden één voor één, met een leuk weetje erbij, en vul je de punten per team in.
- Elk team mag één keer een 🃏 **joker** inzetten. De ronde waarin je de joker gebruikt, telt dubbel.
- Als alle rondes gespeeld zijn, zie je de uitslag met een podium.
- Met de pijltjestoetsen of de spatiebalk ga je naar de volgende vraag.
- Speel je zelf ook mee? Spiek dan niet: het antwoord staat onder elke vraag, maar is vervaagd tot je er met de muis overheen gaat.

## Goed om te weten

- **Maak de quiz thuis van tevoren.** Hij wordt automatisch bewaard in je eigen account, dus je kunt hem op een ander apparaat verder spelen als je daar met hetzelfde Claude-account bent ingelogd.
- De quiz is privé: ook als je de link deelt, kunnen anderen jouw vragen en antwoorden niet zien.
- Je hebt internet nodig om de pagina op claude.ai te openen.
- Lukt een ronde niet, dan klik je erop om het opnieuw te proberen.

## Technisch

- Alles zit in één bestand (`index.html`). De pagina gebruikt de mogelijkheden van claude.ai-artifacts: `sample` om Claude vragen te laten maken, en `db` en `user` om de quiz privé per account te bewaren.
- Buiten claude.ai, bijvoorbeeld als je het bestand lokaal opent, kan de pagina geen vragen maken.
- De eerste versie werkte met een eigen API-key. Die staat nog in de git-geschiedenis (commit `55f346f`).
