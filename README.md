# QR Studio — Generatore di Codici QR Moderno & Personalizzato

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla%20ES6+-yellow.svg)](https://developer.mozilla.org/it/docs/Web/JavaScript)
[![Privacy: 100% Client-Side](https://img.shields.io/badge/Privacy-100%25%20Client--Side-brightgreen.svg)](#privacy--sicurezza)
[![Responsive: Mobile & Desktop](https://img.shields.io/badge/Responsive-Mobile%20%26%20Desktop-purple.svg)](#caratteristiche)

Un'applicazione web moderna, reattiva e orientata alla privacy per generare e personalizzare codici QR in tempo reale. Nessuna registrazione obbligatoria, nessun tracciamento invasivo e generazione interamente eseguita sul dispositivo dell'utente.

---

## 🚀 Caratteristiche Principali

### 1. Inserimento Dati Flessibile
- **🔗 Link / URL**: formattazione e validazione automatica `https://`.
- **📶 Credenziali Wi-Fi**: 
  - SSID di rete, crittografia (**WPA/WPA2/WPA3**, **WEP**, **Aperta**), password (con toggle visibilità) e supporto a reti nascoste.
  - Connessione istantanea tramite scansione fotocamera iOS / Android (`WIFI:S:...;T:...;P:...;H:...;;`).
- **📱 Profili Social**:
  - Selezione rapida con icone e URL formattati per **Instagram**, **TikTok**, **YouTube**, **LinkedIn**, **X (Twitter)**, **WhatsApp**, **Telegram** e **Facebook**.
- **📝 Testo Libero & Note**: per messaggi, appunti e vCard.
- **🔍 Ispettore di Scansione Live**: anteprima testuale in tempo reale per verificare esattamente cosa leggerà lo smartphone al momento dell'inquadratura.

### 2. Donazioni Volontarie (Stessa Pagina)
- Riquadro donazioni elegante e non invasivo direttamente nella pagina.
- Importi rapidi predefiniti (**2$**, **5$**, **10$**, **20$**, **50$**) oppure **campo personalizzato** per digitare qualsiasi importo libero.
- Scelta del metodo preferito (Stripe / Carta di Credito, PayPal, Satispay).

### 3. Piano PRO a 5$ all'Anno (Personalizzazione Grafica Completa)
- **🖼️ Logo Personalizzato al Centro**:
  - Upload file immagine personale (PNG, JPG, SVG, WebP) o selezione da icone rapide tematiche.
  - Slider per dimensione logo (15% - 32%) e arrotondamento bordi.
  - Sfondo protettivo di contrasto che garantisce leggibilità al 100%.
  - **Error Correction Level H (30%)** automatico: recupera fino a un terzo della matrice coperta dal logo.
- **🔲 Stili dei Punti (Dots Style)**: Quadrati classici, Punti arrotondati, Cerchi (*Dots*), Diamanti eleganti (*Classy*).
- **🎯 Angoli ed Occhi (Finder Patterns)**:
  - Forma cornice esterna: Quadrata, Arrotondata, Circolare.
  - Occhio interno: Quadrato o Rotondo.
  - **Colore indipendente per gli angoli**: per contrasti cromatici ad alto impatto.
- **🎨 Sfumature & Gradienti**: Gradiente Lineare a 45° o Radiale centrale con selettore del secondo colore.
- **🪟 Sfondo Trasparente**: ideale per inserire il QR su menù, volantini, biglietti da visita o mockup grafici.
- **🏷️ Cornice con Call-To-Action (Frame / CTA)**: banner in basso o in alto con testo modificabile (*"SCAN ME"*, *"CONNETTITI AL WI-FI"*, *"SEGUICI"*).
- **📥 Esportazioni ad Alta Risoluzione**:
  - PNG scalabile: Standard (500px), HD (1000px), Ultra-HD (2000px) e **Stampa Tipografica 4K (4000x4000 px)**.
  - **SVG Vettoriale Lossless**: perfetto per tipografie, stampe e cartellonistica.
  - **Copia negli Appunti** & **Stampa con Layout A4**.

---

## 🔒 Privacy & Sicurezza
- **100% Client-Side**: L'intera elaborazione e il rendering della matrice avvengono esclusivamente all'interno del browser dell'utente.
- **Nessun Dato Trasmesso**: Password Wi-Fi, link personali e immagini di loghi non vengono mai inviati a server remoti.

---

## 🛠️ Come Eseguire o Pubblicare

### Esecuzione Locale Immediata
Non richiede alcun server né build step! Basta fare doppio clic sul file `index.html` o aprire con qualsiasi browser.

Oppure avvia un server locale:
```bash
# Con Python
python -m http.server 8000

# Oppure con Node (npx)
npx serve
```
Poi apri `http://localhost:8000` nel tuo browser.

### Pubblicazione su GitHub Pages
1. Vai nelle **Impostazioni (Settings)** della repository su GitHub.
2. Scorri fino alla voce **Pages**.
3. Sotto **Build and deployment** > **Source**, seleziona `Deploy from a branch`.
4. Scegli il branch `main` (o `master`) e la cartella `/ (root)` e premi **Save**.
5. Il sito sarà online in meno di 1 minuto con certificato HTTPS gratuito!

---

## 📄 Licenza
Rilasciato sotto licenza [MIT](LICENSE). Libero per uso personale e commerciale.
