# Tradera Optimizer

AI-driven prisuppskattning och annonsoptimering för [Tradera.com](https://www.tradera.com) — Sveriges största auktionssajt.

## Funktioner

### Prisuppskattning
När du besöker en Tradera-annons visas en flytande panel (nedre högra hörnet) med:
- AI-uppskattat marknadsvärde (t.ex. "250–350 kr")
- Tillförlitlighetsnivå (Hög / Medel / Låg)
- Prisbedömning (Riktigt fynd / Bra pris / Marknadspris / Dyrt)

### Annonsoptimering
Klicka på tilläggsikonen för att:
- Beskriva din vara och välja kategori
- Få en SEO-optimerad titel (max 80 tecken)
- Få en engagerande beskrivning med relevanta sökord
- Få föreslaget startpris och taggar
- Få tips för en bättre annons

## Installation

1. Öppna `chrome://extensions/` i Chrome
2. Aktivera **Utvecklarläge** (övre högra hörnet)
3. Klicka **Läs in okomprimerat tillägg**
4. Välj mappen `tradera-optimizer`

## Konfiguration

1. Klicka på Tradera Optimizer-ikonen i verktygsfältet
2. Klicka **Inställningar**
3. Ange din OpenAI API-nyckel (hämta en från [platform.openai.com](https://platform.openai.com/api-keys))
4. Klicka **Spara**

## Teknik

- Chrome Extension Manifest V3
- Vanilla JavaScript (inga ramverk)
- OpenAI GPT-4o för AI-analys
- All text på svenska

## Projektstruktur

```
tradera-optimizer/
├── manifest.json          # Extension manifest (V3)
├── popup/
│   ├── popup.html         # Popup UI
│   ├── popup.css          # Popup styling
│   └── popup.js           # Popup logik
├── content/
│   └── content.js         # Content script för Tradera-sidor
├── background/
│   └── service-worker.js  # Bakgrundstjänst med AI-integration
├── styles/
│   └── content.css        # Styling för flytande panel
├── icons/                 # Tilläggsikoner
└── lib/
    └── api.js             # OpenAI API-integration
```

## Licens

MIT
