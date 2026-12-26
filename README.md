# 🍻 Maak jouw pubquiz

Een pubquiz voor een weekendje weg met vrienden, of gewoon voor jezelf. Je kiest een paar thema's, en Claude maakt voor elk thema een ronde van 10 vragen. Daarna speel je de quiz ronde voor ronde.

## Twee manieren om hem te gebruiken

Het is één bestand (`index.html`) dat op twee plekken werkt.

| | **Lokaal met API-key** | **Op claude.ai** |
|---|---|---|
| Openen | Dubbelklik op `index.html` | https://claude.ai/artifact/BRcLF1BHHtrKMwxNKTwPfT |
| Vragen gemaakt door | Claude Sonnet 5.6, via je Anthropic API-key | Je eigen Claude-abonnement |
| Kosten | Ongeveer 3 cent per ronde (geschat): met $5 maak je zo'n 30 quizzen van 5 rondes | Geen extra kosten; het gaat van je abonnementslimieten af |
| Opslaan | In deze browser | In je Claude-account, ook op andere apparaten |
| Internet | Alleen nodig om de vragen te maken; spelen kan offline | Nodig om de pagina te openen |

**Online voor vrienden:** zet de pagina op GitHub Pages en de key in de Cloudflare Worker in [worker/](worker/README.md). Iedereen vult dan alleen een quizwachtwoord in, en de vragen worden gemaakt op jouw tegoed zonder dat iemand je key ziet. Zet het adres van de Worker in `index.html` bij `PROXY_URL`.

Een API-key maak je aan op https://console.anthropic.com. Vul hem in bij stap 3 van de quiz. De key blijft in je browser en gaat alleen naar Anthropic. Zet hem nooit in een bestand of in git.

## Starten

1. Klik op **Begin** en loop de drie stappen door. Kies of je in teams speelt of solo (ieder voor zich, of helemaal alleen). Vul daarna de teams of spelers, de thema's en de moeilijkheid in. Je kunt ook eigen thema's toevoegen, bijvoorbeeld "Harry Potter".
2. Klik op **Maak de quiz**. Op claude.ai vraagt de pagina de eerste keer of hij Claude mag gebruiken; kies dan **Toestaan**.
3. De rondes worden twee tegelijk gemaakt. Laat de pagina open tot ze klaar zijn.

## Spelen

- Klik in het overzicht op een ronde. Je ziet eerst de 10 vragen; teams schrijven hun antwoorden op papier.
- Daarna onthul je de antwoorden één voor één, met een leuk weetje erbij, en vul je de punten per team in.
- Elk team mag één keer een 🃏 **joker** inzetten. De ronde waarin je de joker gebruikt, telt dubbel.
- Als alle rondes gespeeld zijn, zie je de uitslag met een podium.
- Met de pijltjestoetsen of de spatiebalk ga je naar de volgende vraag.
- Speel je zelf ook mee? Spiek dan niet: het antwoord staat onder elke vraag, maar is vervaagd tot je er met de muis overheen gaat.

## Goed om te weten

- **Maak de quiz thuis van tevoren**, zodat je tijdens het weekend alleen nog hoeft te spelen.
- Op claude.ai is de quiz privé: ook als je de link deelt, kunnen anderen jouw vragen en antwoorden niet zien.
- Lukt een ronde niet, dan klik je erop om het opnieuw te proberen. Is de key fout of je tegoed op, dan stopt de pagina meteen en zie je wat er mis is.

## Technisch

- Op claude.ai gebruikt de pagina de mogelijkheden van artifacts: `sample` om Claude vragen te laten maken, en `db` en `user` om de quiz privé per account te bewaren.
- Lokaal laadt de pagina de Anthropic SDK (vanaf esm.sh) pas als je vragen laat maken. Hij vraagt per ronde om gestructureerde JSON van `claude-sonnet-5-6`, met server-side fallbacks aan.
