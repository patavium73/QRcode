/**
 * QR Studio — API Server & Stripe Integration
 * Fornisce:
 * 1. Registrazione e Login utenti con crittografia password (bcrypt) e token JWT
 * 2. Creazione sessioni Stripe Checkout per Abbonamento PRO (5$/anno)
 * 3. Creazione sessioni Stripe Checkout per Donazioni ad importo libero
 * 4. Webhook Stripe per aggiornare automaticamente lo stato PRO degli utenti
 */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'qr_studio_super_secret_key_2026';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://patavium73.github.io/QRcode';

// Inizializzazione Stripe SDK
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder';
const stripe = require('stripe')(stripeSecretKey);

// Database leggero con persistenza su file JSON
const DB_FILE = path.join(__dirname, 'users_db.json');

function loadUsers() {
    try {
        if (!fs.existsSync(DB_FILE)) {
            fs.writeFileSync(DB_FILE, JSON.stringify({}), 'utf-8');
            return {};
        }
        const data = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(data || '{}');
    } catch (e) {
        console.error('Errore lettura database utenti:', e);
        return {};
    }
}

function saveUsers(users) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), 'utf-8');
    } catch (e) {
        console.error('Errore scrittura database utenti:', e);
    }
}

// -----------------------------------------------------------------------------
// Middleware: Webhook Stripe richiede body RAW (non parsato come JSON)
// -----------------------------------------------------------------------------
app.post('/api/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;
    try {
        if (endpointSecret && sig) {
            event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
        } else {
            // Modalità sviluppo o test manuale
            event = JSON.parse(req.body.toString());
        }
    } catch (err) {
        console.error(`❌ Errore verifica webhook Stripe: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Gestione degli eventi di pagamento completato
    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object;
            console.log(`✅ Pagamento Stripe completato per la sessione: ${session.id}`);

            const userId = session.client_reference_id || (session.metadata && session.metadata.userId);
            const userEmail = session.customer_email || (session.metadata && session.metadata.userEmail);
            const isProPurchase = session.metadata && session.metadata.type === 'pro_subscription';

            if (isProPurchase && (userId || userEmail)) {
                const users = loadUsers();
                const userKey = (userEmail || '').toLowerCase();
                let user = users[userKey];

                if (!user && userId) {
                    user = Object.values(users).find(u => u.id === userId);
                }

                if (user) {
                    const now = new Date();
                    now.setFullYear(now.getFullYear() + 1);
                    user.isPro = true;
                    user.proExpires = now.toLocaleDateString('it-IT');
                    user.stripeCustomerId = session.customer;
                    user.stripeSubscriptionId = session.subscription;
                    saveUsers(users);
                    console.log(`👑 Utente ${user.email} promosso a PRO fino al ${user.proExpires}!`);
                }
            }
            break;
        }

        case 'customer.subscription.deleted': {
            const subscription = event.data.object;
            const users = loadUsers();
            for (const email in users) {
                if (users[email].stripeSubscriptionId === subscription.id) {
                    users[email].isPro = false;
                    console.log(`🔒 Abbonamento PRO terminato per l'utente ${email}`);
                }
            }
            saveUsers(users);
            break;
        }

        default:
            console.log(`Evento Stripe non gestito: ${event.type}`);
    }

    res.json({ received: true });
});

// -----------------------------------------------------------------------------
// Middleware standard per le altre rotte
// -----------------------------------------------------------------------------
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Middleware di autenticazione JWT
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token di autenticazione mancante.' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ error: 'Token non valido o scaduto.' });
        }
        req.user = decoded;
        next();
    });
}

// -----------------------------------------------------------------------------
// Rotte Autenticazione Utenti
// -----------------------------------------------------------------------------

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'QR Studio Backend', timestamp: new Date() });
});

// Registrazione
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Tutti i campi (nome, email, password) sono obbligatori.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'La password deve contenere almeno 6 caratteri.' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const users = loadUsers();

        if (users[normalizedEmail]) {
            return res.status(409).json({ error: 'Un account con questa email è già registrato.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = {
            id: 'usr_' + Date.now() + Math.random().toString(36).substring(2, 7),
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            isPro: false,
            registeredAt: new Date().toISOString()
        };

        users[normalizedEmail] = newUser;
        saveUsers(users);

        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, isPro: newUser.isPro },
            JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.status(201).json({
            message: 'Registrazione completata con successo.',
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                isPro: newUser.isPro,
                registeredAt: newUser.registeredAt
            }
        });
    } catch (err) {
        console.error('Errore registrazione:', err);
        res.status(500).json({ error: 'Errore interno del server durante la registrazione.' });
    }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email e password sono obbligatori.' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const users = loadUsers();
        const user = users[normalizedEmail];

        if (!user) {
            return res.status(401).json({ error: 'Credenziali non valide o utente inesistente.' });
        }

        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) {
            return res.status(401).json({ error: 'Password errata.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, isPro: user.isPro },
            JWT_SECRET,
            { expiresIn: '30d' }
        );

        res.json({
            message: 'Accesso eseguito con successo.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isPro: user.isPro,
                proExpires: user.proExpires || null
            }
        });
    } catch (err) {
        console.error('Errore login:', err);
        res.status(500).json({ error: 'Errore interno del server durante il login.' });
    }
});

// Profilo Utente Corrente
app.get('/api/auth/me', authenticateToken, (req, res) => {
    const users = loadUsers();
    const user = users[req.user.email];

    if (!user) {
        return res.status(404).json({ error: 'Utente non trovato.' });
    }

    res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        isPro: user.isPro,
        proExpires: user.proExpires || null
    });
});

// -----------------------------------------------------------------------------
// Rotte Pagamenti Stripe Checkout
// -----------------------------------------------------------------------------

// Crea sessione Stripe Checkout per Abbonamento PRO (5$/anno)
app.post('/api/checkout/pro', async (req, res) => {
    try {
        const { userEmail, userId } = req.body;

        if (!userEmail) {
            return res.status(400).json({ error: 'userEmail è obbligatorio per l\'abbonamento PRO.' });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            customer_email: userEmail,
            client_reference_id: userId || undefined,
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'QR Studio PRO — Abbonamento Annuale',
                            description: 'Sblocco illimitato logo, gradienti, stili personalizzati, cornici, SVG vettoriale e 4K per 365 giorni.',
                        },
                        unit_amount: 500, // 5.00 USD
                        recurring: {
                            interval: 'year'
                        }
                    },
                    quantity: 1
                }
            ],
            mode: 'subscription',
            metadata: {
                type: 'pro_subscription',
                userEmail: userEmail,
                userId: userId || ''
            },
            success_url: `${FRONTEND_URL}/?pro_activated=true&session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${FRONTEND_URL}/#funzionalita-pro`
        });

        res.json({ url: session.url, sessionId: session.id });
    } catch (err) {
        console.error('Errore creazione sessione Stripe PRO:', err);
        res.status(500).json({ error: err.message || 'Impossibile creare la sessione Stripe.' });
    }
});

// Crea sessione Stripe Checkout per Donazione Volontaria (Importo libero)
app.post('/api/checkout/donation', async (req, res) => {
    try {
        const { amount, donorEmail } = req.body;
        const donationAmount = Math.max(1, parseFloat(amount) || 5);
        const amountInCents = Math.round(donationAmount * 100);

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            customer_email: donorEmail || undefined,
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Donazione Volontaria a QR Studio 💖',
                            description: `Supporto per il mantenimento e l'evoluzione open-source del generatore QR.`
                        },
                        unit_amount: amountInCents
                    },
                    quantity: 1
                }
            ],
            mode: 'payment',
            metadata: {
                type: 'voluntary_donation',
                amount: donationAmount.toString()
            },
            success_url: `${FRONTEND_URL}/?donation_success=true&amount=${donationAmount}`,
            cancel_url: `${FRONTEND_URL}/#supporta`
        });

        res.json({ url: session.url, sessionId: session.id });
    } catch (err) {
        console.error('Errore creazione sessione donazione Stripe:', err);
        res.status(500).json({ error: err.message || 'Impossibile creare la sessione Stripe per la donazione.' });
    }
});

// Avvio Server
app.listen(PORT, () => {
    console.log(`🚀 Server QR Studio in esecuzione sulla porta ${PORT}`);
    console.log(`🔗 Frontend consentito: ${FRONTEND_URL}`);
});
