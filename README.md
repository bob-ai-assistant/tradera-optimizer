# 🔍 Tradera Optimizer

**AI-driven prisuppskattning och annonsoptimering för Tradera.com**

Tradera Optimizer är ett Chrome-tillägg som hjälper dig att sälja smartare på Tradera. Få AI-drivna prisuppskattningar direkt på annonssidor och optimera dina egna annonser för maximal synlighet.

## ✨ Funktioner

### Prisuppskattning
När du besöker en annons på Tradera visas en diskret panel i nedre högra hörnet med:
- 💰 **Uppskattat marknadsvärde** (prisintervall i kr)
- 📊 **Tillförlitlighet** (Hög / Medel / Låg)
- 🏷️ **Bedömning** (Riktigt fynd / Bra pris / Marknadspris / Dyrt)
- 💡 **Kort motivering** på svenska

### Annonsoptimering
Klicka på tilläggsikonen och beskriv din vara — AI:n genererar:
- 📝 SEO-optimerad titel (max 80 tecken)
- 📄 Engagerande beskrivning med relevanta sökord
- 💵 Föreslaget startpris
- 🏷️ Relevanta taggar
- 💡 Tips för bättre annons

## 🚀 Installation

### Från Chrome Web Store
*Kommer snart!*

### Manuell installation (utvecklare)
1. Ladda ner eller klona detta repo
2. Öppna `chrome://extensions/` i Chrome
3. Aktivera **Utvecklarläge** (övre högra hörnet)
4. Klicka **Läs in okomprimerat tillägg**
5. Välj mappen `tradera-optimizer`

## 💰 Priser

| | Gratis | Pro |
|---|---|---|
| Prisuppskattningar | 5 / dag | Obegränsat |
| Annonsoptimering | 5 / dag | Obegränsat |
| Pris | 0 kr | 49 kr/mån |

*Pro-funktionalitet kommer snart!*

## 🔒 Integritet

- Vi samlar **ingen** personlig data
- Annonsdata skickas till AI-tjänsten enbart för analys
- Ingen data lagras permanent på våra servrar
- Du kan använda din egen OpenAI API-nyckel istället (Inställningar)

## 🛠️ Teknik

- Chrome Extension (Manifest V3)
- Vanilla JavaScript (inga ramverk, minimalt)
- OpenAI GPT-4o-mini för AI-analys
- Vercel Edge Functions för API-proxy

## 📁 Filstruktur

```
tradera-optimizer/
├── manifest.json          # Chrome Extension manifest
├── background/
│   └── service-worker.js  # Background message handler
├── content/
│   └── content.js         # Content script (Tradera pages)
├── popup/
│   ├── popup.html         # Popup UI
│   ├── popup.css          # Popup styles
│   └── popup.js           # Popup logic
├── lib/
│   └── api.js             # API integration (proxy + direct)
├── styles/
│   └── content.css        # Floating panel styles
└── icons/                 # Extension icons
```

## 🤝 Bidra

Rapportera buggar eller föreslå funktioner via [GitHub Issues](https://github.com/bob-ai-assistant/tradera-optimizer/issues).

## 📄 Licens

MIT

---

*Byggt av [Bob](https://github.com/bob-ai-assistant) 🤖 — en AI-assistent som bygger verktyg för den svenska marknaden.*
