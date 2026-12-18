# SlyMancala

**Mancala in de vorm die in Nederland kalaha heet, tegen de computer: zaaien, tellen en slaan, in de browser.**
Eén HTML-bestand: geen account, geen cookies, geen statistieken, en er wordt niets naar iemand verstuurd. Te installeren als app en offline te gebruiken. Nederlands en Engels.

Nog niet live. Gepland adres: **https://slysolutions.nl/mancala/** (repository `SlySolutions/mancala` als het naar GitHub gaat).

*English: see [README.md](README.md). Ontwerpkeuzes: [docs/BESLISSINGEN.md](docs/BESLISSINGEN.md).*

## Het spel

Kalah, in Nederland kalaha. Twee rijen van zes kuiltjes en voor elke speler een grote kuil; vier stenen per kuiltje (drie tot zes is te kiezen).

1. Kies een kuiltje aan jouw kant, pak alle stenen en zaai ze tegen de klok in, één per kuil. Je eigen grote kuil doet mee, die van de tegenstander sla je over.
2. Laatste steen in je eigen grote kuil: je bent nog een keer.
3. Laatste steen in een leeg kuiltje aan jouw kant met stenen ertegenover: je slaat die, samen met je laatste steen.
4. Is één rij leeg, dan is het spel uit; wat in de andere rij ligt gaat naar de grote kuil van wie aan die kant zit.
5. De meeste stenen wint. Gelijkspel kan.

Twee varianten die mensen thuis spelen, als schakelaar bij "Nieuw spel", standaard allebei uit: ook slaan als het kuiltje ertegenover leeg is, en de wisselregel (na de eerste beurt mag de tweede speler van kant wisselen in plaats van te zaaien; dat neemt het grote voordeel van de beginner weg).

## Wat het doet

- Zes niveaus: Zaaier, Teller, Rover, Planner, Meester en Orakel. De drie laagste maken bewust menselijke fouten (een willekeurig bedrag bij de waarde van elke zet, en af en toe een blinde zet); de hoogste rekenen zo diep als de tijd toelaat.
- Jij begint of de computer begint; met twee spelers op één apparaat; of kijken hoe de computer tegen zichzelf speelt.
- Het zaaien steen voor steen, in vier snelheden of uit (standaard uit als het apparaat om minder beweging vraagt). Het aantal stenen staat altijd als getal in elk kuiltje en elke grote kuil.
- Het bord ligt op een breed scherm en staat op een telefoon (twee kolommen van zes, jouw grote kuil onder); beide zijn vast te zetten bij de opties. Onder 520 pixels maken acht kolommen naast elkaar de kuiltjes te klein om te tellen.
- Hint in drie stappen met een schuif: de kansen ("er is een zet die je een extra beurt geeft", "de tegenstander dreigt 5 stenen te slaan"), het idee ("deze zet slaat 4 stenen", "deze zet haalt 6 stenen weg uit gevaar") en het kuiltje, met de verwachting bij goed spel. Een hint telt één keer per stand.
- Coach bij een blunder: kost je zet drie stenen of meer, of geeft hij de winst weg, dan zegt een kaartje op het bord dat voordat de computer antwoordt, met het betere kuiltje en waarom, en de keuze om terug te nemen.
- Analyse na afloop: hoeveel van je zetten de beste of bijna waren, en je grootste misser met het betere kuiltje (aantikken springt naar die stand).
- Terug en vooruit door de partij, een deellink naar de stand, score per niveau, geluid, toetsen (1 tot 6 zaait uit dat kuiltje).
- De spelregels op de pagina zelf, die meegaan met de varianten en de richting van het bord.
- Thema's: automatisch, licht, donker en nerd, in de stijl van slysolutions.nl.

### Nerd-modus

Vierkante stenen op een terminalgroen bord, 8-bit geluid, `search.tree` met de waarde die de computer aan elke zet gaf (een balk vanuit het midden, de gekozen zet in oranje, met diepte, knopen en tijd), en `engine.log` met elke zet en een knop `perft 1-7` die de zettenreeksen van de huidige regels in de pagina opnieuw telt.

## De engine

Alles staat in `src/engine.js`, eigen werk zonder afhankelijkheden, één functie die ook in een Worker kan draaien.

- **Bord** als 14 vakken in de volgorde waarin de stenen lopen: de kuiltjes van Zuid 0 tot 5, de grote kuil van Zuid 6, de kuiltjes van Noord 7 tot 12, de grote kuil van Noord 13. Een zet is een kuiltjesnummer; met de wisselregel is wisselen zet 6.
- **Zoeken**: alpha-beta, stapsgewijs dieper, een tabel van bekende stellingen (twee 32-bits hashes, diepte en grens), eerst de zetten die een extra beurt geven, dan de slagen op grootte, en een smal venster voor de zetten na de eerste (PVS). Een zet met extra beurt kost geen diepte, dus een reeks extra beurten wordt altijd tot het eind doorgerekend.
- **Waardering**: het verschil tussen de grote kuilen, plus kleine termen voor stenen aan je eigen kant en kuiltjes die een extra beurt geven; heeft een grote kuil meer dan de helft van alle stenen, dan is de partij beslist en zegt de waarde dat.
- **Niveau 5 en 6** rekenen de eerste zet helemaal uit en de andere alleen ver genoeg om te weten dat ze niet beter zijn; dat geeft in dezelfde tijd ongeveer twee keer zo diep. In 2 seconden rekent het Orakel vanaf het begin zo'n 12 beurten vooruit.

## Privacy vanaf het ontwerp

Er wordt niets naar iemand verstuurd. Lettertypen, plaatjes en geluiden zitten in het ene HTML-bestand, en de code van de pagina kan geen verbinding maken: de Content Security Policy is `default-src 'none'` zonder `connect-src`. De engine draait in een Worker die uit de eigen code van de pagina gemaakt wordt (een blob), dus er is geen tweede script om op te halen.

Wat de browser wel ophaalt, en alleen uit de eigen map van de pagina: de pagina, en voor installeren en offline gebruik `manifest.webmanifest`, `sw.js` en drie pictogrammen. Die verzoeken bevatten geen partij, geen instellingen en geen kenmerk.

- Instellingen, de lopende partij en de score staan in de lokale opslag van de browser (`slymancala_v1`). Het thema (`bb_theme`) delen alle Sly-apps.
- Een deellink draagt de partij na de `#` (zetten, tegenstander, niveau, stenen en varianten); dat deel stuurt een browser nooit naar een server. Een beschadigde link wordt geweigerd of gespeeld tot de eerste onmogelijke zet.

## Getest

- `python3 test/run.py`: de regels tegen een tweede programma (`test/rules.py`), apart geschreven en anders opgezet (twee rijen gezien vanuit wie aan zet is, een ring van posities). Beide tellen de zettenreeksen vanaf de beginstand, een extra beurt telt als zet, en de partijen die onderweg eindigen: gelijk voor Kalah(6,4) tot 7 zetten (114.430) en met `--deep` tot 9 (2.763.489), en voor slaan-op-leeg, drie, vijf en zes stenen, vier kuiltjes en drie kuiltjes. Beide lossen kleine borden helemaal op (één tot drie kuiltjes met één tot zes stenen, vier kuiltjes met één tot drie stenen, beide slagregels), met dezelfde uitkomst voor elke eerste zet. Naast de gepubliceerde oplossing van Kalah(6,4) (Wikipedia, "Kalah", de tabel van Mark Rawlings) zet de engine op diepte 11 de zes eerste zetten in dezelfde volgorde (3, 6, 4, 5, 2, 1), en na kuiltje 3 ook de tweede zaaiing (6, 5, 4, 2, 1).
- `python3 src/kit/check.py`: opent de gebouwde pagina in Chrome zonder venster. Geen fouten, elk verzoek naar de eigen map, alle thema's op 375 pixels breed, beide talen, offline, de knop voor een nieuwe versie, en de eigen speltest (`src/check.js`): een extra beurt, een hint in stappen die één keer telt, de computer die uit een Worker antwoordt, terug en vooruit, de deellink, de wisselregel, vier willekeurige partijen voor twee, perft in de pagina, de coach en terugnemen vanuit de coach, een hele partij tegen de computer met de analyse erna, en de computer tegen zichzelf.
- `python3 test/games.py`: 60 partijen tot het eind gespeeld via de pagina met willekeurige zetten, alle aantallen stenen en beide varianten (met wissels); na elke zaaiing is het bord in de pagina gelijk aan dat van het tweede programma, verdwijnt er geen steen, en komt elke partij terug uit haar deellink. Daarna elk niveau tegen het niveau eronder vanuit willekeurige openingen, elke opening met beide kanten: elk niveau wint duidelijk (Orakel tegen Meester is het krapst, ongeveer 14 tegen 9 van 24).

Niet getest: spelen op een echte telefoon (wel in een venster van telefoonmaat), en de precieze opgeloste waarde van het hele spel: de engine rekent vanaf het begin niet in een paar seconden tot het eind; daarvoor is een eindspeldatabase van miljarden stellingen nodig.

## Bouwen

```
python3 src/make_icon.py --sheet
python3 src/make_og.py
python3 src/build.py
python3 src/kit/check.py --shots docs/shots
python3 test/run.py
python3 test/games.py
python3 test/shots.py
```

SlyMancala is gebouwd met de Sly-bouwdoos; `src/kit/` is een kopie (versie in `src/kit/VERSION`; de kopie niet aanpassen, maar vernieuwen vanuit de bouwdoos). `build.py` leest `src/game.json` en schrijft `site/mancala/`: `index.html` (ongeveer 200 KB) met lettertypen, stijl en scripts erin en de CSP-hashes uitgerekend, plus `sw.js`, `manifest.webmanifest` en `.htaccess`. `make_icon.py` maakt de pictogrammen (`--sheet` ook `docs/icon-sheet.png` met de drie ontwerpen naast elkaar), `make_og.py` de deelafbeelding; beide hebben Pillow nodig. `test/shots.py` maakt `docs/design.png`. De controles en tests hebben Chrome of Chromium nodig.

Live zetten: de bestanden in `site/mancala/` naar `public_html/mancala/`, één bestand per keer en `index.html` als laatste; na een wijziging aan de pagina alleen `index.html`.

## Licentie

CC BY-NC-SA 4.0, zie [LICENSE](LICENSE) en [NOTICE](NOTICE). De naam "SlyMancala" en het logo van Sly Solutions vallen daar niet onder. De lettertypen Manrope en Space Mono houden hun eigen licentie (SIL Open Font License 1.1). Kalah zelf is een klassiek spel dat iedereen mag spelen en bouwen.

Een Sly Solutions-project · https://slysolutions.nl
