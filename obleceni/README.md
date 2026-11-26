# VLNA – e-shop s oblečením a virtuální zkušební kabinkou

Celý obchod je jeden soubor `index.html` (bez serveru, bez sestavování).

## Co umí
- **Zkušební kabinka** – zákazník si oblečení vyzkouší:
  - **Kamera** – oblečení se v reálném čase přichytí na ramena, trup a ruce a hýbe se s ním,
  - **Fotka** – nahraje fotku postavy,
  - **Figurína** – ukázka bez kamery.
- **Doporučení velikosti** – z výšky zákazníka a postavy na kameře/fotce odhadne šířku ramen,
  označí doporučenou velikost a ukáže, jestli bude kousek těsný / akorát / oversize
  (oblečení se ve zkušebně podle velikosti i viditelně zvětší nebo zmenší).
- Listování kolekcí šipkami nebo přejetím prstem, uložení fotky z kabinky (📸).
- Katalog, košík (pamatuje si obsah), objednávkový formulář (odešle se e-mailem).
- Rozpoznávání postavy běží **jen v prohlížeči zákazníka** (MediaPipe Pose) – video ani fotky se nikam neposílají.

## Úpravy
Na začátku skriptu v `index.html`:
- `SHOP` – název, **e-mail pro objednávky** (`objednavky@vlna-obleceni.cz` je zástupný – změňte!), doprava,
- `PRODUCTS` – produkty: název, cena, typ (`sweater`, `hoodie`, `tee`, `jacket`), barvy a vzor (`wave`, `stripes`, `checker`, `circle`, `zip`, `none`),
- `GARMENT_SH` – šířka oděvu v ramenou pro jednotlivé velikosti (podle vaší tabulky velikostí).

## Spuštění a zveřejnění
```bash
cd obleceni && python3 -m http.server 8000   # http://localhost:8000
```
Kamera funguje jen přes **https** (nebo localhost) – GitHub Pages, Netlify i Vercel https mají.
Po zapnutí GitHub Pages bude obchod na adrese `…github.io/<repozitář>/obleceni/`.
