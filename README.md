# QR Studio — Generatore di Codici QR Moderno & Personalizzato

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla%20ES6+-yellow.svg)](https://developer.mozilla.org/it/docs/Web/JavaScript)
[![Privacy: 100% Client-Side](https://img.shields.io/badge/Privacy-100%25%20Client--Side-brightgreen.svg)](#privacy--sicurezza)
[![Responsive: Mobile & Desktop](https://img.shields.io/badge/Responsive-Mobile%20%26%20Desktop-purple.svg)](#caratteristiche)
[![Google Consent Mode v2](https://img.shields.io/badge/Google-Consent%20Mode%20v2-blue.svg)](#cookie--conformità-gdpr)

Un'applicazione web moderna, reattiva e orientata alla privacy per generare e personalizzare codici QR in tempo reale. Include sistema di autenticazione utenti, piano PRO da 5$/anno rigidamente protetto, donazioni ad importo libero, gestione consensi approvata da Google (Consent Mode v2 + GDPR) e integrazione pagamenti Stripe.

---

## 🚀 Caratteristiche Principali

### 1. Inserimento Dati Flessibile
- **🔗 Link / URL**: formattazione e validazione automatica `https://`.
- **📶 Credenziali Wi-Fi**: 
  - SSID di rete, crittografia (**WPA/WPA2/WPA3**, **WEP**, **Aperta**), password con toggle visibilità e supporto a reti nascoste.
  - Connessione istantanea tramite scansione fotocamera iOS / Android (`WIFI:S:...;T:...;P:...;H:...;;`).
- **📱 Profili Social**:
  - Selezione rapida con icone e URL formattati per **Instagram**, **TikTok**, **YouTube**, **LinkedIn**, **X (Twitter)**, **WhatsApp**, **Telegram** e **Facebook**.
- **📝 Testo Libero & Note**: per messaggi, appunti e vCard.
- **🔍 Ispettore di Scansione Live**: anteprima testuale in tempo reale per verificare esattamente cosa leggerà lo smartphone al momento dell'inquadratura.

### 2. Donazioni Volontarie (Stessa Pagina)
- Riquadro donazioni elegante e non invasivo direttamente nella pagina.
- Importi rapidi predefiniti (**2$**, **5$**, **10$**, **20$**, **50$**) oppure **campo personalizzato** per digitare qualsiasi importo libero.
- Scelta del metodo preferito (**Stripe Checkout**, **PayPal.Me**, **Satispay**).

### 3. Piano PRO a 5$ all'Anno (Personalizzazione Grafica Completa)
- **Gating Rigoroso**: le opzioni avanzate sono completamente bloccate finché l'utente non è registrato e ha un abbonamento PRO attivo.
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
- **🏷️ Cornice con Call-To-Action (Frame / CTA)**: banner in basso o in alto con testo personalizzabile (*"SCAN ME"*, *"CONNETTITI AL WI-FI"*, *"SEGUICI"*).
- **📥 Esportazioni ad Alta Risoluzione**:
  - PNG scalabile: Standard (500px), HD (1000px), Ultra-HD (2000px) e **Stampa Tipografica 4K (4000x4000 px)**.
  - **SVG Vettoriale Lossless**: perfetto per tipografie, stampe e cartellonistica.
  - **Copia negli Appunti** & **Stampa con Layout A4**.

---

## 💳 Configurazione Pagamenti & Donazioni

Tutta la configurazione si trova nel file centralizzato **`js/config.js`**:

```javascript
const QR_CONFIG = {
    payments: {
        mode: 'payment_links', // 'payment_links' (consigliato per GitHub Pages) oppure 'demo'
        stripe: {
            publishableKey: 'pk_test_...',
            // Link di pagamento Stripe per l'abbonamento PRO a 5$/anno:
            proPaymentLinkUrl: 'https://buy.stripe.com/...',
            // Link di pagamento Stripe per donazioni libere:
            donationPaymentLinkUrl: 'https://donate.stripe.com/...'
        },
        paypal: {
            paypalMeUsername: 'tuonome',
            donateUrl: 'https://www.paypal.com/donate/...'
        },
        satispay: {
            payUrl: 'https://tag.satispay.com/tuonome'
        }
    }
};
```

### Come creare i Payment Links su Stripe (Gratuito in 2 minuti)
1. Accedi alla tua [Dashboard Stripe](https://dashboard.stripe.com/).
2. Vai su **Altro > Payment Links** (oppure cerca "Payment Links").
3. Clicca **Nuovo**:
   - **Per il Piano PRO**: Crea un prodotto con nome *"QR Studio PRO"*, prezzo **5,00 USD / anno** con ricorrenza annuale. Incolla l'URL in `proPaymentLinkUrl`.
   - **Per le Donazioni**: Crea un prodotto con nome *"Donazione Volontaria QR Studio"*, seleziona *"Consenti ai clienti di scegliere l'importo"*. Incolla l'URL in `donationPaymentLinkUrl`.
4. Salva il file `js/config.js`: il sito è immediatamente pronto per incassare senza bisogno di server!

---

## 👤 Sistema di Registrazione Utenti

QR Studio supporta due modalità di autenticazione:

1. **Modalità Client-Side / LocalStorage (Attiva di default)**:
   - Funziona al 100% su GitHub Pages senza bisogno di configurare alcun server esterno.
   - Supporta registrazione email/password, login e simulazione Google Sign-in.
   - Memorizza lo stato e la scadenza della licenza PRO (365 giorni).
   - Codice promozionale di test: `PRO2026` per attivare istantaneamente il piano PRO per scopi di verifica.

2. **Modalità Backend Server Node.js (Cartella `/server`)**:
   - Fornito con server Express pronto all'uso in `server/server.js`.
   - Autenticazione crittografata con `bcryptjs` e token `JWT`.
   - Gestione delle sessioni Stripe Checkout e Webhook per la promozione automatica degli account a PRO alla ricezione del pagamento.
   - Leggi la guida completa in [server/README.md](server/README.md).

---

## 🍪 Cookie & Conformità GDPR
- **Google Consent Mode v2**: integrato e preconfigurato con consenso iniziale negato (`analytics_storage: denied`, `ad_storage: denied`, `ad_user_data: denied`, `ad_personalization: denied`).
- **Banner Dock Non Invasivo**: opzioni chiare *"Accetta tutti"*, *"Rifiuta non necessari"* e *"Personalizza"*.
- **Pulsante Flottante Permanente**: trigger in basso a sinistra per rivedere o revocare il consenso in qualsiasi momento.
- **Pagine Legali Complete**: Privacy Policy, Cookie Policy con tabella dettagliata e Termini di Servizio consultabili da modale dedicata.

---

## 🔒 Privacy & Sicurezza
- **100% Client-Side**: L'intera elaborazione e il rendering della matrice avvengono esclusivamente all'interno del browser dell'utente.
- **Nessun Dato Trasmesso**: Password Wi-Fi, link personali e immagini di loghi non vengono mai inviati a server remoti.

---

## 📄 Licenza
Rilasciato sotto licenza [MIT](LICENSE). Libero per uso personale e commerciale.
