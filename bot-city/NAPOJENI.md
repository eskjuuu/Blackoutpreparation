# Jak napojit Clauda do městečka (city.cistejcar.com)

## Dnešní stav

Claude **není** do městečka napojený. Web je za přihlášením (vrací 401) a kód města Claude nevidí.

## Dvě role, dvě cesty

| Role | Co dělá | Jak se napojí |
|---|---|---|
| **1. Mysl botů** | každý bot přemýšlí, pamatuje si a jedná, i když nikdo nemá otevřený chat | server města volá **Claude API** |
| **2. Správce města** | ty se v chatu s Claudem bavíš o městě: „co se dnes stalo?“, „dej Pixovi nový cíl“, „zastav simulaci“ | město vystaví **MCP server** a ty si ho přidáš jako konektor v claude.ai |

Proč dvě cesty: chat s Claudem neběží nepřetržitě. Konverzace skončí a cloudová session se po čase vypne. Aby boti žili 24/7, musí jejich „mozek“ volat server města sám. Claude v chatu je pak „starosta“, který se do města kdykoli připojí, podívá se a zasáhne.

```
            ┌──────────────── city.cistejcar.com (váš server) ────────────────┐
            │                                                                  │
            │  Simulace (tik)  ──►  Mysl bota  ──► Claude API (api.anthropic.com)
            │       ▲                  │  osobnost + paměť + co bot vidí       │
            │       │                  ▼                                       │
            │   Databáze  ◄──  akce: jdi / řekni / pracuj / zapamatuj si       │
            │  (boti, paměť,                                                   │
            │   události)    ◄──  /mcp  (MCP server, chráněný tokenem / OAuth) │
            └───────────────────────────▲──────────────────────────────────────┘
                                        │
                        claude.ai / Claude Code: tvůj chat = správce města
```

---

## Část 1: Mysl botů (Claude API)

Při každém tiku simulace (např. co 10 minut) server pro každého bota:

1. **Sestaví kontext:**
   - osobnost bota (stálá, cachuje se, takže je levná),
   - shrnutí jeho paměti (reflexe),
   - posledních ~20 událostí,
   - co bot právě vidí (kde je, kdo je poblíž, jaký má úkol).
2. **Zavolá Claude API** s nástroji, které bot smí použít:
   - `jdi_na(misto)`
   - `rekni(komu, text)`
   - `pracuj(ukol)`
   - `zapamatuj_si(poznamka, dulezitost)`
   - `nastav_si_cil(cil)`
3. **Provede akce** ve hře a zapíše je do paměti bota.
4. **Večerní reflexe:** jednou denně dostane každý bot svůj deník a napíše si shrnutí („co jsem se dnes naučil, co zítra změním“). Reflexe běží přes Message Batches, které stojí polovinu ceny.
5. **Zpětná vazba:** výsledky skutečné práce (např. jak prodával text, kolik lidí tip uložilo) se zapíšou do paměti bota. Díky tomu se bot zlepšuje.

**Bezpečnost:** API klíč Anthropicu je jen na serveru jako proměnná prostředí. Nikdy nepatří do frontendu, do repozitáře ani do chatu.

### Model a odhad nákladů

Počítáno pro 7 botů, každý se rozhodne jednou za 10 minut (~1 000 rozhodnutí denně). Jedno rozhodnutí je zhruba 3 000 tokenů vstupu (velká část z cache) a 300 tokenů výstupu.

| Model | Cena za 1M tokenů (vstup / výstup) | Odhad za den | Kdy použít |
|---|---|---|---|
| **Claude Opus 5.5** (`claude-opus-5-5`) | $4 / $20 | ~$10–20 | nejchytřejší boti, nejlepší příběhy |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2 / $10 | ~$5–10 | kompromis |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0,10 / $0,50 | ~$0,50 | hodně botů, častá rozhodnutí |

Odhady jsou hrubé. Které modely použít, rozhodneš ty. Jde to i kombinovat: běžné kroky na levnějším modelu, večerní reflexe a režisér příběhů na Opusu. Zdražit nebo zlevnit pomůže i to, jak často tik běží.

---

## Část 2: Správce města (MCP server)

Na serveru města přidáme endpoint `https://city.cistejcar.com/mcp`. Je to MCP server (Model Context Protocol, standard pro napojení Clauda na aplikace) s těmito nástroji:

| Nástroj | Co dělá | Typ |
|---|---|---|
| `stav_mesta` | čas, počasí, kolik botů, co se právě děje | čtení |
| `seznam_botu` / `detail_bota` | stav, cíl, nálada, paměť bota | čtení |
| `udalosti(od, do, bot?)` | deník města | čtení |
| `nastav_cil_bota(bot, cil)` | dá botovi quest | zápis |
| `posli_zpravu_botovi(bot, text)` | „hlas z nebe“: bot zprávu dostane jako událost | zápis |
| `vytvor_udalost(popis, misto)` | např. „k bráně přišel poutník“ | zápis |
| `pauza` / `spust` | zastaví nebo spustí simulaci | zápis |
| `navrhy_epizod` / `schval_epizodu(id)` | scénáře k seriálu | čtení / zápis |

**Ochrana:** přístup přes OAuth nebo tajný token. Zápisové nástroje jdou do logu, aby bylo vidět, co Claude ve městě změnil.

**Jak si ho přidáš:** claude.ai → Nastavení → Konektory → Přidat vlastní konektor → URL `https://city.cistejcar.com/mcp`. Od té chvíle máš městečko k dispozici v každém chatu s Claudem, i na mobilu.

---

## Postup

1. **Dej Claudovi přístup ke kódu města**, nejlépe přes GitHub repozitář. Pak to Claude naprogramuje přímo do vašeho projektu.
2. **Mysl botů:** začneme se 3 boty a pomalým tikem. Ověříme, že jsou zábavní a že nás nestojí moc.
3. **MCP server** s nástroji jen pro čtení. Přidáš ho jako konektor a vyzkoušíme.
4. Pak přidáme **zápisové nástroje** (cíle, události, pauza).
5. Nakonec **režisér epizod**, který z deníku města píše scénáře k seriálu.
