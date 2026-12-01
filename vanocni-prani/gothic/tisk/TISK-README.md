# Gothic Deluxe: podklady pro tiskárnu

Každý z 10 návrhů je tu ve dvou jazycích (CZ = Ježíšek, EN = Santa). Ke každému jsou dva soubory:

| Soubor | Co to je |
|---|---|
| `Gothic-XX-<návrh>-<cz/en>-TISK.pdf` | barevný tiskový podklad: 2 strany (1 = venku, 2 = uvnitř) |
| `Gothic-XX-<návrh>-<cz/en>-BILA-VRSTVA.pdf` | maska pro bílý podtisk nebo metalickou fólii, 600 dpi (černá = tisknout) |

## Specifikace pro tiskárnu

- **Formát po ořezu:** 297 × 210 mm (A4 na šířku), po přeložení **A5 (148,5 × 210 mm)**
- **Spadávka:** 3 mm na každé straně, tedy formát PDF 303 × 216 mm. Ořezové značky nejsou, ořezává se na střed.
- **Bezpečná zóna:** veškerý text a rámečky jsou aspoň 6 mm od ořezu.
- **Big / přeložení:** svisle uprostřed (148,5 mm od levé hrany ořezu). Na straně 1 je vlevo zadní a vpravo přední obálka.
- **Oboustranný tisk:** strana 2 se převrací přes kratší hranu.
- **Papír:** černý karton 300–350 g/m², ideálně matný (např. Plike, Keaykolour Black, Materica Pitch Black).
- **Tisk:** digitální tisk s bílým tonerem jako podtiskem pod barvami (a ideálně se stříbrným nebo zlatým tonerem), nebo ofset či digitál s ražbou fólií podle souboru BILA-VRSTVA.
  Barevný podklad je v RGB a černé pozadí se na černý papír netiskne (nechává se papír).
- **Kontrola:** před sérií si nechte vytisknout 1 nátisk každého návrhu.

## Balení jednoho kusu

1. přání A5 (přeložené),
2. bílá gelová tužka (např. Uni-ball Signo UM-153 nebo Sakura Gelly Roll 08 bílá),
3. obálka C5 (162 × 229 mm), ideálně černá nebo stříbrná,
4. ochranný sáček nebo kartonová výztuha do bublinkové obálky.

Hmotnost balíčku je asi 90 g (v Shopify nastaveno 90 g).

Generátor: `node src/gothic-print.js` (všech 10) nebo `node src/gothic-print.js 3` (jen návrh 3).
