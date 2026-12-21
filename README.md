# czasomapa.pl – strona startowa

Strona-wizytówka Czasomapy do startu portalu: odliczanie do 1 stycznia 2027, 0:00 czasu polskiego, zwiastuny
(16:9 na ekranach poziomych, 9:16 na pionowych) i utwór „Fidlarowy Bieg” w pętli – po kliknięciu „Włącz muzykę”,
bo przeglądarki nie odtwarzają dźwięku bez gestu. Po zerze zegar zmienia się w „Czasomapa już działa”.

Od 21 XII 2026 strona ma cztery karty, pod tymi samymi adresami co w portalu, który zastąpi ją 1 I 2027 (linki
udostępnione teraz zadziałają też po starcie). Odliczanie jest w każdej karcie.

| adres | karta | film |
|---|---|---|
| `#/` | Miejscowość | zwiastun filmów miejscowości |
| `#/biznes` | Biznes – historia firmy albo instytucji | zwiastun z pokazowych filmów o Petrochemii Płock i UMK (z publicznych źródeł, bez udziału ORLEN i UMK) |
| `#/zyciorys` | Życiorys – historia człowieka | zwiastun z próbnego filmu-życiorysu o fikcyjnej postaci (tylko pion 9:16 – także na komputerze; plansza tytułowa z portretem) |
| `#/o-projekcie` | O projekcie: trzy rodzaje filmów, jak powstaje film, autor, dane i licencje | zwiastun filmów miejscowości |

Nieznany adres (np. adres portalu) pokazuje kartę Miejscowość. Zwiastun karty dodaje się wpisem w `KARTY`
(skrypt na końcu `index.html`): pliki w `wideo/` – `zwiastun_<karta>_9x16.mp4` i `_16x9.mp4` (H.264, 30 kl./s,
bez dźwięku, `+faststart`) oraz plakaty; `tylkoPion: true` – film tylko w pionie.

**Newsletter.** Formularz pokazuje się tylko tam, gdzie odpowiada API Czasomapy (`/api/konfiguracja` z włączonym
newsletterem) – czyli na serwerze usługi po przeniesieniu domeny z GitHub Pages (strona startowa leży wtedy
w `/srv/strona-startowa`, `serwer/przelaczenie_domeny.md` w repozytorium usługi). Na GitHub Pages formularz jest
ukryty: strona statyczna nie zapisze adresu. Linki z e-maili (`#/newsletter/potwierdz|wypisz/<token>`) przed startem
otwierają tę stronę i ona je obsługuje.

Statyczna strona bez ciasteczek i zewnętrznych zasobów, publikowana przez GitHub Pages z gałęzi `main`
(domena w pliku `CNAME`).

- `index.html` – strona (style i skrypt w środku),
- `wideo/` – zwiastuny (H.264, bez dźwięku) i plakaty,
- `muzyka/` – utwór (MP3),
- `czcionki/` – Cinzel, Montserrat, Barlow Condensed (SIL Open Font License, `czcionki/LICENCJA.txt`),
- `logo.svg`, `ikona.svg`, `obrazy/og.jpg`, `obrazy/zyciorys_przelot.jpg` – z portalu Czasomapy.

Mapy w zwiastunach: © autorzy OpenStreetMap (ODbL), mapy WIG.
