# czasomapa.pl – strona startowa

Strona Czasomapy do startu portalu 1 lutego 2027, 0:00 czasu polskiego. Od 27 XII 2026 w nowym układzie: mapa Polski
z 63 010 miejscowościami, wyszukiwarka, cztery rodzaje filmu (miejscowość lub dzielnica, budynek lub firma, gmina,
życiorys) i odliczanie. Zamówień jeszcze nie przyjmuje: ostatni krok pokazuje, kiedy ruszą.

| krok | co widać |
|---|---|
| 1 | mapa, wyszukiwarka, lista województw, zwiastun |
| 2 | „O czym ma być film?” – cztery kafelki z krótkimi klipami |
| 3 | opis rodzaju filmu, miejsce, adres, nazwa firmy albo osoba |
| 4 | mapa przybliżona do miejsca, termin startu zamówień |

Adresy sprzed zmiany działają: `#/biznes` i `#/zyciorys` otwierają swój rodzaj filmu, `#/o-projekcie` opis projektu,
a nieznany adres mapę. Przycisk „Wstecz” przeglądarki cofa o jeden krok.

**Zwiastuny** otwierają się na całym ekranie: `wideo/zwiastun_<rodzaj>_9x16.mp4` i `_16x9.mp4` (H.264, bez dźwięku,
`+faststart`) z plakatami `plakat_…`. Lista jest w skrypcie w `ZW`, podpisy w `podpisy`. Muzyka („Fidlarowy Bieg”) gra
dopiero po kliknięciu, bo przeglądarki nie odtwarzają dźwięku bez gestu.

**Listy z mapy – newsletter Czasomapy.** Na stronie głównej, w podsumowaniu wyboru filmu i w „O projekcie”
można otworzyć najnowszy numer. Działa też bezpośredni adres `#/newsletter`. W pierwszym numerze czytelnik
wybiera stację na linii Puck–Hel i sprawdza, jak w 1922 r. kolej obliczała odległość do opłaty.

- Na GitHub Pages działają lektura i subskrypcja [RSS](newsletter.xml). Czytnikowi wystarczy adres
  `https://czasomapa.pl/newsletter.xml`. Strona nie zbiera tam adresów e-mail.
- Na serwerze usługi dołącza formularz, gdy `/api/konfiguracja` zwróci włączony newsletter i treść zgody.
  Adres trafia na listę po potwierdzeniu linkiem z wiadomości. Strona obsługuje też wypisanie przez
  `#/newsletter/wypisz/<token>`.
- Przy publikacji nowego numeru zaktualizuj razem `index.html` i `newsletter.xml` z tego samego wydania.
  Tekst oraz odnośnik do źródła pochodzą ze wspólnego pliku RSS w repozytorium usługi.

Statyczna strona bez ciasteczek i zewnętrznych zasobów, publikowana przez GitHub Pages z gałęzi `main` (domena w pliku
`CNAME`). Plik `index.html` powstaje ze wspólnego źródła w prywatnym repozytorium usługi – większe zmiany trzeba robić tam.

- `index.html` – strona (style i skrypt w środku),
- `dane/` – kontury województw (Natural Earth), gminy i miejscowości (TERYT, GUS; Państwowy Rejestr Nazw Geograficznych, GUGiK),
- `klipy/` – krótkie klipy rodzajów filmu,
- `wideo/`, `muzyka/`, `obrazy/` – zwiastuny, utwór i obraz do udostępnień,
- `czcionki/` – Cinzel, Montserrat, Barlow Condensed (SIL Open Font License, `czcionki/LICENCJA.txt`).

Mapy w zwiastunach: © autorzy OpenStreetMap (ODbL), mapy WIG.
