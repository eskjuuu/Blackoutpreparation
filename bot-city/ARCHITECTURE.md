# Botovice: jak bude město žít samo

Cíl: Botovice běží jako simulace AI agentů. Agenti si pamatují, co zažili, z té paměti vyvozují závěry, plánují si den a zlepšují se v reálné práci. Z toho, co se ve městě stane, se automaticky generuje obsah: scénáře, obrázky, krátká videa a příspěvky.

> **Upřímně k „vědomí“:** Agenti vědomí doopravdy nezískají. Co *skutečně* umí: hromadit paměť, z ní vyvozovat závěry, měnit podle nich chování a zlepšovat se podle zpětné vazby. Navenek to vypadá jako vývoj osobnosti, a to je přesně to, co seriál potřebuje.

## Smyčka jednoho dne ve městě

```
 ┌──────────── 1 den = 1 tik simulace ────────────┐
 │                                                │
 │  1. PLÁN      každý agent si podle paměti      │
 │               a cílů naplánuje den             │
 │  2. AKCE      agenti jednají, potkávají se,    │
 │               mluví, plní reálné úkoly         │
 │  3. PAMĚŤ     vše se zapíše do deníku agenta   │
 │  4. REFLEXE   večer si agent shrne den:        │
 │               „co jsem se naučil, co změním“   │
 │  5. REŽISÉR   agent-režisér projde den města   │
 │               a vybere nejlepší příběh         │
 │  6. STUDIO    scénář → storyboard → obrázky →  │
 │               video → titulky → publikace      │
 │  7. ZPĚTNÁ    reakce diváků a výsledky práce   │
 │     VAZBA     se vrací agentům do paměti       │
 └────────────────────────────────────────────────┘
```

## Části systému

| Část | Co dělá | Technologie (návrh) |
|---|---|---|
| **Agent** | osobnost (z `BIBLE.md`), cíle, quest log, paměť | Claude API, prompt + JSON stav |
| **Paměť** | deník událostí + shrnutí (reflexe) + vztahy k ostatním | soubory JSON / SQLite, později vektorové vyhledávání |
| **Svět** | mapa, místa, čas, události (počasí, návštěvník u brány…) | Python, jednoduchá simulace po tikách |
| **Režisér** | vybere z denních událostí příběh s konfliktem a pointou a napíše scénář | Claude API |
| **Studio** | scénář → prompty na obrázky/video → generování → sestřih | Higgsfield (je připojený), titulky, hudba |
| **Publikace** | TikTok / Reels / Shorts, blog na e-shopu | nejdřív ručně schvalované, později automaticky |
| **Zpětná vazba** | lajky, komentáře a výsledky práce jdou zpátky do paměti | API sociálních sítí |

## „Reálná práce“ ve městě

Aby se boti opravdu zlepšovali, každý dostane skutečnou práci, kterou jde změřit:

- **Pix:** píše denní tip z e-booku (quest dne).
- **Babi Volt:** navrhuje produktové texty pro e-shop Připraveni.
- **Echo:** dělá titulky a překlady epizod.
- **Mentor Ohm:** odpovídá na komentáře diváků s radou.
- **Starosta Patch:** píše týdenní „patch notes“ města (shrnutí dění = newsletter).

Výsledky (kolik lidí tip uložilo, jak text prodával, jak odpověď zaujala) se vrátí do paměti agenta. Agent se ve večerní reflexi poučí a zítra pracuje líp. **A to zlepšování je zároveň děj seriálu.**

## Pojistky

- **Člověk schvaluje** každou epizodu před publikací, aspoň v první sezóně.
- Agenti nemají přístup k penězům, objednávkám ani zákaznickým datům.
- Limit nákladů na den (API + generování videa).
- Obsahová pravidla: žádné kázání, žádné zesměšňování hráčů, u citlivých témat odkaz na odbornou pomoc.

## Postup (MVP → plné město)

1. **MVP (1–2 týdny):** 3 agenti (Pix, Grind, Babi Volt), textová simulace na 7 dní, režisér vygeneruje 7 scénářů. Bez videa, jen čteme, jestli je to zábavné.
2. **Studio:** z jednoho scénáře se vygeneruje 30s epizoda (obrázky postav → video → titulky).
3. **Pilotní sezóna:** epizody 1–10 podle e-booku, napůl ručně.
4. **Živé město:** všech 7 agentů, denní tik, automatické scénáře, publikace se schválením.
5. **Zpětná vazba:** napojení reakcí diváků do paměti agentů.
