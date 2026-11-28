# Backend API & Stripe Setup — QR Studio

Questo modulo Node.js / Express gestisce l'autenticazione degli utenti e l'integrazione sicura con Stripe per l'abbonamento PRO (5$/anno) e le donazioni ad importo libero.

---

## 📋 Funzionalità Incluse

1. **Autenticazione Utenti**:
   - `POST /api/auth/register`: Registrazione con hashing della password (`bcryptjs`) e rilascio token JWT.
   - `POST /api/auth/login`: Verifica credenziali e rilascio sessione JWT.
   - `GET /api/auth/me`: Verifica stato profilo e licenza PRO.

2. **Pagamenti Stripe Checkout**:
   - `POST /api/checkout/pro`: Crea una sessione Stripe Checkout per l'abbonamento annuale ricorrente da **5.00$ / anno**.
   - `POST /api/checkout/donation`: Crea una sessione Stripe Checkout per donazioni una tantum ad importo libero (minimo 1.00$).

3. **Webhook Stripe**:
   - `POST /api/webhook/stripe`: Riceve gli eventi da Stripe con verifica crittografica della firma `stripe-signature`. All'evento `checkout.session.completed`, attiva automaticamente l'abbonamento PRO per l'account utente corrispondente.

---

## 🚀 Guida all'Installazione Locale

### 1. Installazione Dipendenze
```bash
cd server
npm install
```

### 2. Configurazione Variabili d'Ambiente
Copia il file di esempio `.env.example` in `.env`:
```bash
cp .env.example .env
```
Compila con le tue chiavi Stripe:
- `STRIPE_SECRET_KEY`: La tua chiave segreta Stripe (`sk_test_...` o `sk_live_...` da [Stripe Dashboard > API keys](https://dashboard.stripe.com/apikeys)).
- `STRIPE_WEBHOOK_SECRET`: Il segreto webhook Stripe.
- `FRONTEND_URL`: URL del tuo sito web (es. `https://patavium73.github.io/QRcode` o `http://localhost:8080`).

### 3. Avvio del Server
```bash
npm start
```
Il server sarà attivo su `http://localhost:3000`.

---

## ⚡ Test dei Webhook Stripe in Locale con Stripe CLI

Per testare i pagamenti completi in locale:
1. Installa [Stripe CLI](https://stripe.com/docs/stripe-cli).
2. Avvia l'ascolto dei webhook reindirizzandoli al tuo server:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhook/stripe
   ```
3. Copia il segreto `whsec_...` generato da Stripe CLI dentro `STRIPE_WEBHOOK_SECRET` nel tuo `.env`.
4. Invia un evento di test:
   ```bash
   stripe trigger checkout.session.completed
   ```

---

## 🌐 Deploy Gratuito su Render / Railway / Vercel

Puoi pubblicare questo server gratuitamente su piattaforme come:
- **Render.com**: Crea un nuovo "Web Service", collega la cartella `server` e aggiungi le variabili d'ambiente.
- **Railway.app**: Collega il repository e imposta le variabili d'ambiente.
- Una volta ottenuto l'URL del server (es. `https://qr-api.onrender.com`), inseriscilo nel file `js/config.js` del frontend:
  ```javascript
  auth: {
      provider: 'api',
      api: {
          baseUrl: 'https://qr-api.onrender.com/api'
      }
  }
  ```
