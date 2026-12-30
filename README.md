# czasomapa.pl – strona startowa

Strona Czasomapy do startu portalu 1 lutego 2027, 0:00 czasu polskiego. Od 29 XII 2026 zaczyna się od pytania
„Jaką historię chcesz zobaczyć?” i czterech filarów z ruchomymi podglądami: Twój adres, Twoja miejscowość,
Twoja firma / Twoja instytucja, Twoja gmina. Zamówień jeszcze nie przyjmuje: ostatni krok pokazuje, kiedy ruszą.

| krok | co widać |
|---|---|
| 1 | pytanie, odliczanie, cztery filary, zwiastun i historia życia w stopce |
| 2 | „Polska czy Niemcy?” – przyciskiem albo na mapie |
| 3 | formularz zależny od filaru: miejscowość i adres, miejscowość, nazwa i siedziba firmy, gmina |
| 4 | miejsce na mapie, wybór wydarzeń w skrócie, termin startu zamówień |

Adresy: `#/adres` (działa też dawne `#/budynek`), `#/miejscowosc`, `#/biznes` (firma i instytucja), `#/gmina`, `#/zyciorys`, `#/o-projekcie`; nieznany adres
otwiera początek strony. Przycisk „Wstecz” przeglądarki cofa o jeden krok.

**Zwiastuny** otwierają się na całym ekranie: `wideo/zwiastun_<rodzaj>_9x16.mp4` i `_16x9.mp4` (H.264, bez dźwięku,
`+faststart`) z plakatami `plakat_…`. Lista jest w skrypcie w `ZW`, podpisy w `podpisy`. Muzyka („Fidlarowy Bieg”) gra
dopiero po kliknięciu, bo przeglądarki nie odtwarzają dźwięku bez gestu.
„Twój adres” (`zwiastun_adres_…`, od 30 XII 2026) i „Twoja miejscowość” mają własny dźwięk z lektorem (`dzwiek:true` w `ZW`); przycisk zwiastuna jest od drugiego kroku, przy wyborze kraju.

**Newsletter.** Pole „Twój e-mail” pod filarami i przycisk w ostatnim kroku otwierają formularz ze zgodą. Gdy na tej samej domenie odpowiada API
Czasomapy, zapis idzie do niego. Na GitHub Pages przeglądarka wrzuca zapis do prywatnego magazynu w Scaleway, a zadanie „Newsletter” w repozytorium
usługi co pół godziny przenosi go na listę i wysyła prośbę o potwierdzenie. Formularz z magazynu pobiera się dopiero po otwarciu okna.
Linki z e-maili (`#/newsletter/potwierdz|wypisz/<token>`) obsługuje ta strona.

Statyczna strona bez ciasteczek i bez zewnętrznych zasobów (wyjątek: formularz newslettera, po otwarciu okna), publikowana przez GitHub Pages z gałęzi `main` (domena w pliku
`CNAME`). Plik `index.html` powstaje ze wspólnego źródła w prywatnym repozytorium usługi – większe zmiany trzeba robić tam.

- `index.html` – strona (style i skrypt w środku),
- `dane/` – kontury województw i landów (Natural Earth), gminy i miejscowości (TERYT, GUS; Państwowy Rejestr Nazw Geograficznych, GUGiK),
  miejscowości w Niemczech (Nadrenia Północna-Westfalia: © BKG (2026) dl-de/by-2-0, dane zmienione, i OpenStreetMap, ODbL; reszta: GeoNames, CC BY 4.0),
- `klipy/` – krótkie klipy rodzajów filmu,
- `wideo/`, `muzyka/`, `obrazy/` – zwiastuny, utwór i obraz do udostępnień,
- `czcionki/` – Cinzel, Montserrat, Barlow Condensed (SIL Open Font License, `czcionki/LICENCJA.txt`).

Mapy w zwiastunach: © autorzy OpenStreetMap (ODbL), mapy WIG.
