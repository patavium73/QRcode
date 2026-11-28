/**
 * QR Studio — Configurazione Globale Pagamenti & Autenticazione
 * 
 * Questo file centralizza la configurazione per:
 * 1. Pagamenti Stripe (Payment Links per abbonamento PRO 5$/anno e donazioni libere)
 * 2. Donazioni alternative (PayPal.Me, Satispay)
 * 3. Sistema di Autenticazione (Client/Local, Firebase Auth per GitHub Pages, o Backend API)
 */
const QR_CONFIG = {
    // -------------------------------------------------------------------------
    // Configurazione Pagamenti & Donazioni
    // -------------------------------------------------------------------------
    payments: {
        // Modalità:
        // 'payment_links' -> Ideale per GitHub Pages: reindirizza direttamente ai Payment Links sicuri di Stripe
        // 'demo'          -> Modalità test con codici coupon (es. PRO2026) e feedback simulato
        mode: 'payment_links',

        stripe: {
            // Chiave pubblica Stripe (pk_test_... o pk_live_...)
            // Visibile su: https://dashboard.stripe.com/apikeys
            publishableKey: 'pk_test_TYooMQauvdEDq54NiTphI7jx',

            // Link di Pagamento Stripe per l'Abbonamento PRO (5$ all'anno)
            // Generabile in 2 minuti su: https://dashboard.stripe.com/payment-links
            // Configurazione consigliata: Prodotto ricorrente a 5,00 USD / anno
            proPaymentLinkUrl: 'https://buy.stripe.com/test_eVaeV71eD3Pffzq6oo',

            // Link di Pagamento Stripe per Donazioni Volontarie
            // Configurazione consigliata: Tipo "I clienti scelgono l'importo" (minimo 1$)
            donationPaymentLinkUrl: 'https://donate.stripe.com/test_14k8wV7CX71r1IC9AA'
        },

        paypal: {
            // Username PayPal.Me (es. 'il_tuo_username')
            // Crea il tuo link su: https://www.paypal.com/paypalme/
            paypalMeUsername: 'patavium73',
            // Oppure link diretto pulsante donazioni PayPal:
            donateUrl: 'https://www.paypal.com/donate/'
        },

        satispay: {
            // Tag Satispay o link personalizzato
            payUrl: 'https://tag.satispay.com/patavium'
        }
    },

    // -------------------------------------------------------------------------
    // Configurazione Autenticazione Utenti
    // -------------------------------------------------------------------------
    auth: {
        // Provider:
        // 'local'    -> Memorizzazione sicura client-side (Zero configurazione, 100% funzionante subito su GitHub Pages)
        // 'firebase' -> Autenticazione Cloud reale via Firebase SDK (Email/Password, Google Sign-in, recupero password)
        // 'api'      -> Connessione a un server backend dedicato (es. server Node.js in /server)
        provider: 'local',

        // Configurazione Firebase Auth (compilare per attivare Google Sign-in e login cloud)
        // Ottienila creando un progetto gratuito su: https://console.firebase.google.com
        firebase: {
            apiKey: "INSERISCI_TUA_FIREBASE_API_KEY",
            authDomain: "qr-studio-pro.firebaseapp.com",
            projectId: "qr-studio-pro",
            storageBucket: "qr-studio-pro.appspot.com",
            messagingSenderId: "1234567890",
            appId: "1:1234567890:web:abcdef123456"
        },

        // Configurazione Backend API dedicato (per deploy su Vercel/Render/Server VPS)
        api: {
            baseUrl: 'http://localhost:3000/api'
        }
    }
};

// Esportazione per browser e moduli
if (typeof window !== 'undefined') {
    window.QR_CONFIG = QR_CONFIG;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = QR_CONFIG;
}
