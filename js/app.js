/**
 * QR Studio - Application Controller
 * Handles user interactions, QR data encoding, real-time preview,
 * User Authentication (Registration / Login), strict PRO gating ($5/yr),
 * voluntary donation modal, and file exports.
 */
document.addEventListener('DOMContentLoaded', function() {
    'use strict';

    // -------------------------------------------------------------------------
    // User & Session Database Helpers (LocalStorage)
    // -------------------------------------------------------------------------
    function getStoredUsers() {
        try {
            return JSON.parse(localStorage.getItem('qr_users_db') || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveStoredUsers(users) {
        localStorage.setItem('qr_users_db', JSON.stringify(users));
    }

    function getActiveSession() {
        try {
            const raw = localStorage.getItem('qr_user_session');
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function setActiveSession(user) {
        if (!user) {
            localStorage.removeItem('qr_user_session');
        } else {
            localStorage.setItem('qr_user_session', JSON.stringify(user));
            // Also synchronize with users database
            const db = getStoredUsers();
            db[user.email.toLowerCase()] = user;
            saveStoredUsers(db);
        }
    }

    // App State
    const currentUser = getActiveSession();
    const state = {
        activeTab: 'url',
        user: currentUser,
        // PRO is strictly true ONLY when user is logged in AND has isPro === true
        isPro: !!(currentUser && currentUser.isPro),
        resolution: 1000,
        uploadedLogo: null,
        presetLogo: null,
        // Active content
        url: 'https://google.com',
        wifi: {
            ssid: 'Casa_WiFi_5G',
            password: 'PasswordSuperSicura2026',
            encryption: 'WPA',
            hidden: false
        },
        social: {
            platform: 'instagram',
            handle: 'mio_profilo'
        },
        text: 'Benvenuto in QR Studio! Scansiona per scoprire di più.',
        // Style Options (Free defaults)
        dotStyle: 'square',
        dotColor: '#0f172a',
        dotColor2: '#3b82f6',
        gradientType: 'none',
        gradientAngle: 45,
        bgColor: '#ffffff',
        transparentBg: false,
        cornerFrameStyle: 'square',
        cornerDotStyle: 'square',
        cornerColor: '',
        // Logo
        logoSize: 0.24,
        logoBorderRadius: 16,
        logoBgColor: '#ffffff',
        // Frame / CTA
        frameStyle: 'none',
        frameText: 'SCAN ME',
        frameColor: '#0f172a',
        frameTextColor: '#ffffff',
        // Donation state
        donationAmount: 5,
        donationMethod: 'stripe'
    };

    // DOM Elements
    const elements = {
        qrCanvas: document.getElementById('qr-canvas'),
        scanDecodedText: document.getElementById('scan-decoded-text'),
        scanTypeBadge: document.getElementById('scan-type-badge'),
        proStatusBadge: document.getElementById('pro-status-badge'),
        headerUserZone: document.getElementById('header-user-zone'),
        themeToggle: document.getElementById('theme-toggle'),
        themeIcon: document.getElementById('theme-icon'),
        
        // Tabs
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        
        // Content inputs
        inputUrl: document.getElementById('input-url'),
        inputWifiSsid: document.getElementById('wifi-ssid'),
        inputWifiPass: document.getElementById('wifi-password'),
        inputWifiEnc: document.getElementById('wifi-encryption'),
        inputWifiHidden: document.getElementById('wifi-hidden'),
        btnToggleWifiPass: document.getElementById('toggle-wifi-pass'),
        
        selectSocialPlatform: document.getElementById('social-platform'),
        inputSocialHandle: document.getElementById('social-handle'),
        socialPrefix: document.getElementById('social-prefix'),
        inputText: document.getElementById('input-text'),
        
        // Basic Customization
        colorPickerDot: document.getElementById('dot-color'),
        colorPickerBg: document.getElementById('bg-color'),
        colorPresets: document.querySelectorAll('.color-preset'),
        selectEcc: document.getElementById('ecc-level'),
        
        // PRO Card & Elements
        cardProFeatures: document.getElementById('card-pro-features'),
        proLockedOverlay: document.getElementById('pro-locked-overlay'),
        btnLockAuth: document.getElementById('btn-lock-auth'),
        btnLockUpgrade: document.getElementById('btn-lock-upgrade'),
        proBannerStatusText: document.getElementById('pro-banner-status-text'),
        
        logoFileInput: document.getElementById('logo-file-input'),
        removeLogoBtn: document.getElementById('remove-logo-btn'),
        presetLogoBtns: document.querySelectorAll('.preset-logo-btn'),
        sliderLogoSize: document.getElementById('logo-size-slider'),
        valLogoSize: document.getElementById('logo-size-val'),
        sliderLogoRadius: document.getElementById('logo-radius-slider'),
        valLogoRadius: document.getElementById('logo-radius-val'),
        
        dotsStyleBtns: document.querySelectorAll('.dot-style-btn'),
        cornerFrameBtns: document.querySelectorAll('.corner-frame-btn'),
        cornerDotBtns: document.querySelectorAll('.corner-dot-btn'),
        cornerColorPicker: document.getElementById('corner-color'),
        
        gradientSelect: document.getElementById('gradient-type'),
        gradientColor2Group: document.getElementById('gradient-color2-group'),
        colorPickerDot2: document.getElementById('dot-color-2'),
        toggleTransparentBg: document.getElementById('transparent-bg'),
        
        frameStyleSelect: document.getElementById('frame-style'),
        frameTextInputGroup: document.getElementById('frame-text-group'),
        inputFrameText: document.getElementById('frame-text'),
        
        // Downloads & Actions
        downloadPngBtn: document.getElementById('btn-download-png'),
        downloadSvgBtn: document.getElementById('btn-download-svg'),
        copyClipboardBtn: document.getElementById('btn-copy-clipboard'),
        printBtn: document.getElementById('btn-print-qr'),
        resolutionSelect: document.getElementById('download-resolution'),
        
        // Toast
        toast: document.getElementById('toast-notification'),
        toastMessage: document.getElementById('toast-message'),
        
        // Donation
        donationAmountBtns: document.querySelectorAll('.donation-preset-btn'),
        customDonationInput: document.getElementById('custom-donation-amount'),
        donationMethodBtns: document.querySelectorAll('.donation-method-btn'),
        submitDonationBtn: document.getElementById('btn-submit-donation'),
        donationModal: document.getElementById('donation-modal'),
        closeDonationModalBtn: document.getElementById('close-donation-modal'),
        
        // Auth Modal & Elements
        authModal: document.getElementById('auth-modal'),
        closeAuthModalBtn: document.getElementById('close-auth-modal'),
        tabAuthLogin: document.getElementById('tab-auth-login'),
        tabAuthRegister: document.getElementById('tab-auth-register'),
        authPaneLogin: document.getElementById('auth-pane-login'),
        authPaneRegister: document.getElementById('auth-pane-register'),
        formLogin: document.getElementById('form-login'),
        formRegister: document.getElementById('form-register'),
        loginEmail: document.getElementById('login-email'),
        loginPassword: document.getElementById('login-password'),
        regName: document.getElementById('reg-name'),
        regEmail: document.getElementById('reg-email'),
        regPassword: document.getElementById('reg-password'),
        
        // Pro Modal & Elements
        unlockProBtn: document.getElementById('btn-unlock-pro'),
        proModal: document.getElementById('pro-modal'),
        closeProModalBtn: document.getElementById('close-pro-modal'),
        proModalUserInfo: document.getElementById('pro-modal-user-info'),
        proModalUserEmail: document.getElementById('pro-modal-user-email'),
        proModalUnauthWarning: document.getElementById('pro-modal-unauth-warning'),
        proModalCheckoutFields: document.getElementById('pro-modal-checkout-fields'),
        btnProSwitchToAuth: document.getElementById('btn-pro-switch-to-auth'),
        confirmProPurchaseBtn: document.getElementById('btn-confirm-pro-purchase'),
        promoCodeInput: document.getElementById('promo-code-input'),
        applyPromoBtn: document.getElementById('btn-apply-promo'),

        // Additional Auth Controls (Google & Password Reset)
        btnGoogleAuth: document.getElementById('btn-google-auth'),
        btnGoogleAuthReg: document.getElementById('btn-google-auth-reg'),
        linkForgotPassword: document.getElementById('link-forgot-password'),

        // Cookie Banner & Consent
        cookieBanner: document.getElementById('cookie-banner'),
        btnCookieAcceptAll: document.getElementById('btn-cookie-accept-all'),
        btnCookieRejectAll: document.getElementById('btn-cookie-reject-all'),
        btnCookiePreferences: document.getElementById('btn-cookie-preferences'),
        cookieFloatingTrigger: document.getElementById('cookie-floating-trigger'),
        linkCookiePolicyBanner: document.getElementById('link-cookie-policy-banner'),
        linkCookiePreferencesBanner: document.getElementById('link-cookie-preferences-banner'),

        // Cookie Preferences Modal
        cookiePreferencesModal: document.getElementById('cookie-preferences-modal'),
        closeCookiePrefModal: document.getElementById('close-cookie-pref-modal'),
        cookieOptAnalytics: document.getElementById('cookie-opt-analytics'),
        cookieOptMarketing: document.getElementById('cookie-opt-marketing'),
        btnSaveCookiePreferences: document.getElementById('btn-save-cookie-preferences'),
        btnPrefAcceptAll: document.getElementById('btn-pref-accept-all'),
        btnPrefRejectAll: document.getElementById('btn-pref-reject-all'),

        // Legal Modal & Tabs
        legalModal: document.getElementById('legal-modal'),
        closeLegalModalBtn: document.getElementById('close-legal-modal-btn'),
        tabLegalPrivacy: document.getElementById('tab-legal-privacy'),
        tabLegalCookie: document.getElementById('tab-legal-cookie'),
        tabLegalTerms: document.getElementById('tab-legal-terms'),
        legalContentPrivacy: document.getElementById('legal-content-privacy'),
        legalContentCookie: document.getElementById('legal-content-cookie'),
        legalContentTerms: document.getElementById('legal-content-terms'),
        btnFooterPrivacy: document.getElementById('btn-footer-privacy'),
        btnFooterCookie: document.getElementById('btn-footer-cookie'),
        btnFooterTerms: document.getElementById('btn-footer-terms')
    };

    // Social Platform Configurations
    const socialConfigs = {
        instagram: { prefix: 'instagram.com/', base: 'https://instagram.com/' },
        tiktok:    { prefix: 'tiktok.com/@',    base: 'https://tiktok.com/@' },
        youtube:   { prefix: 'youtube.com/@',   base: 'https://youtube.com/@' },
        linkedin:  { prefix: 'linkedin.com/in/',base: 'https://linkedin.com/in/' },
        twitter:   { prefix: 'x.com/',          base: 'https://x.com/' },
        whatsapp:  { prefix: 'wa.me/',          base: 'https://wa.me/' },
        telegram:  { prefix: 't.me/',           base: 'https://t.me/' },
        facebook:  { prefix: 'facebook.com/',   base: 'https://facebook.com/' }
    };

    // Built-in SVG Icons for Logo Presets
    const presetSvgIcons = {
        wifi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#0f172a"><path d="M12 3c-4.97 0-9.48 2.02-12.73 5.27l1.41 1.41c2.89-2.89 6.88-4.68 11.32-4.68s8.43 1.79 11.32 4.68l1.41-1.41c-3.25-3.25-7.76-5.27-12.73-5.27zm0 6c-3.31 0-6.32 1.35-8.49 3.51l1.41 1.41c1.81-1.81 4.31-2.92 7.08-2.92s5.27 1.11 7.08 2.92l1.41-1.41c-2.17-2.16-5.18-3.51-8.49-3.51zm0 6c-1.66 0-3.16.67-4.24 1.76l4.24 4.24 4.24-4.24c-1.08-1.09-2.58-1.76-4.24-1.76z"/></svg>`,
        instagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#E1306C"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
        youtube: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
        link: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2563EB"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>`,
        heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#EF4444"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
        shop: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#10B981"><path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/></svg>`
    };

    function createSvgImage(svgString) {
        const img = new Image();
        const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        img.onload = function() {
            renderQR();
        };
        img.src = url;
        return img;
    }

    function escapeWifi(str) {
        return str.replace(/\\/g, '\\\\')
                  .replace(/;/g, '\\;')
                  .replace(/:/g, '\\:')
                  .replace(/,/g, '\\,')
                  .replace(/"/g, '\\"');
    }

    function getQrPayload() {
        switch (state.activeTab) {
            case 'wifi':
                const ssid = state.wifi.ssid.trim();
                const pass = state.wifi.password;
                const enc = state.wifi.encryption;
                const hid = state.wifi.hidden ? 'true' : 'false';
                return `WIFI:S:${escapeWifi(ssid)};T:${enc};P:${escapeWifi(pass)};H:${hid};;`;

            case 'social':
                const platform = state.social.platform;
                const conf = socialConfigs[platform] || { base: 'https://' };
                let handle = state.social.handle.trim();
                if (handle.startsWith('@')) handle = handle.substring(1);
                if (handle.startsWith('http://') || handle.startsWith('https://')) {
                    return handle;
                }
                return conf.base + handle;

            case 'text':
                return state.text.trim() || 'QR Studio';

            case 'url':
            default:
                let url = state.url.trim();
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    url = 'https://' + url;
                }
                return url;
        }
    }

    function updateInspector(payload) {
        if (!elements.scanDecodedText) return;

        let badgeText = 'URL';
        let displayText = payload;

        if (state.activeTab === 'wifi') {
            badgeText = 'Wi-Fi Network';
            displayText = `SSID: "${state.wifi.ssid}" | Sicurezza: ${state.wifi.encryption} | Password: ${state.wifi.password ? '••••••••' : '(Nessuna)'}`;
        } else if (state.activeTab === 'social') {
            badgeText = `Social (${state.social.platform.toUpperCase()})`;
        } else if (state.activeTab === 'text') {
            badgeText = 'Testo';
        }

        elements.scanTypeBadge.textContent = badgeText;
        elements.scanDecodedText.textContent = displayText;
    }

    // -------------------------------------------------------------------------
    // Main QR Render Routine (Strict PRO Gating)
    // -------------------------------------------------------------------------
    let renderDebounceTimer = null;
    function renderQR() {
        clearTimeout(renderDebounceTimer);
        renderDebounceTimer = setTimeout(() => {
            try {
                const payload = getQrPayload();
                updateInspector(payload);

                // STRICT PRO CHECK: If user is not PRO, all advanced stylings and logo are strictly disabled!
                const isProActive = state.isPro;

                let activeLogo = isProActive ? (state.uploadedLogo || state.presetLogo || null) : null;
                let ecc = activeLogo ? QRCodeGenerator.CorrectLevel.H : (parseInt(elements.selectEcc.value, 10) || QRCodeGenerator.CorrectLevel.H);

                const renderer = new QRRenderer({
                    text: payload,
                    size: 800,
                    errorCorrectionLevel: ecc,
                    // If not PRO, dots must be standard square
                    dotStyle: isProActive ? state.dotStyle : 'square',
                    dotColor: state.dotColor,
                    dotColor2: state.dotColor2,
                    // If not PRO, gradients are disabled
                    gradientType: isProActive ? state.gradientType : 'none',
                    gradientAngle: state.gradientAngle,
                    bgColor: state.bgColor,
                    // If not PRO, transparent background is disabled
                    transparentBg: isProActive ? state.transparentBg : false,
                    // If not PRO, corners must be standard square
                    cornerFrameStyle: isProActive ? state.cornerFrameStyle : 'square',
                    cornerDotStyle: isProActive ? state.cornerDotStyle : 'square',
                    cornerColor: isProActive ? state.cornerColor : '',
                    // Logo is strictly disabled unless PRO
                    logoImage: activeLogo,
                    logoSize: state.logoSize,
                    logoBorderRadius: state.logoBorderRadius,
                    logoBgColor: state.logoBgColor,
                    // Frame & CTA disabled unless PRO
                    frameStyle: isProActive ? state.frameStyle : 'none',
                    frameText: state.frameText,
                    frameColor: state.frameColor,
                    frameTextColor: state.frameTextColor
                });

                renderer.renderCanvas(elements.qrCanvas, 1);
            } catch (err) {
                console.error('Error rendering QR Code:', err);
                showToast('Errore durante la generazione del QR Code. Verifica i dati inseriti.');
            }
        }, 40);
    }

    // -------------------------------------------------------------------------
    // UI Updates based on Auth & PRO Status
    // -------------------------------------------------------------------------
    function updateAuthAndProUI() {
        const user = state.user;
        const isPro = !!(user && user.isPro);
        state.isPro = isPro;

        // 1. Header User Profile Zone
        if (elements.headerUserZone) {
            if (user) {
                const initial = (user.name || user.email || 'U').charAt(0).toUpperCase();
                const tierClass = isPro ? 'tier-pro' : 'tier-free';
                const tierLabel = isPro ? '⭐ PRO' : 'Free';
                elements.headerUserZone.innerHTML = `
                    <div class="user-profile-widget" title="${user.email}">
                        <div class="user-avatar-circle">${initial}</div>
                        <span>${escapeHtml(user.name || user.email.split('@')[0])}</span>
                        <span class="user-tier-pill ${tierClass}">${tierLabel}</span>
                        <button type="button" class="btn-logout" id="btn-user-logout" title="Disconnetti account">Esci</button>
                    </div>
                `;
                const logoutBtn = document.getElementById('btn-user-logout');
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', handleLogout);
                }
            } else {
                elements.headerUserZone.innerHTML = `
                    <button type="button" class="btn-auth-trigger" id="btn-open-auth">
                        <span>👤</span> Accedi / Registrati
                    </button>
                `;
                const openAuthBtn = document.getElementById('btn-open-auth');
                if (openAuthBtn) {
                    openAuthBtn.addEventListener('click', () => openAuthModal('login'));
                }
            }
        }

        // 2. Header PRO Badge
        if (elements.proStatusBadge) {
            if (isPro) {
                elements.proStatusBadge.innerHTML = '<span>⭐</span> PRO ATTIVO';
                elements.proStatusBadge.classList.add('pro-active');
            } else {
                elements.proStatusBadge.innerHTML = '<span>🔒</span> PRO (5$/anno)';
                elements.proStatusBadge.classList.remove('pro-active');
            }
        }

        // 3. Card 3 Locking (Lock Overlay & Control Disable)
        if (elements.cardProFeatures) {
            if (isPro) {
                elements.cardProFeatures.classList.remove('is-locked');
                if (elements.proBannerStatusText) {
                    elements.proBannerStatusText.textContent = `Attivo per l'account ${user.email} (Scadenza: ${user.proExpires || '1 anno'}).`;
                }
            } else {
                elements.cardProFeatures.classList.add('is-locked');
                if (elements.proBannerStatusText) {
                    elements.proBannerStatusText.textContent = user
                        ? 'Non attivo su questo account. Abbonati a 5$/anno per sbloccare.'
                        : 'Non attivo. Registrati e abbonati a 5$/anno per sbloccare.';
                }
            }
        }

        // Disable or Enable PRO Input controls
        const proInputs = [
            elements.logoFileInput,
            elements.sliderLogoSize,
            elements.sliderLogoRadius,
            elements.cornerColorPicker,
            elements.gradientSelect,
            elements.colorPickerDot2,
            elements.toggleTransparentBg,
            elements.frameStyleSelect,
            elements.inputFrameText
        ];
        proInputs.forEach(input => {
            if (input) input.disabled = !isPro;
        });

        // Re-render QR code with appropriate permissions
        renderQR();
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function(m) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
        });
    }

    // -------------------------------------------------------------------------
    // Auth Handlers (Login / Register / Logout)
    // -------------------------------------------------------------------------
    function openAuthModal(defaultTab = 'login') {
        if (!elements.authModal) return;
        switchAuthTab(defaultTab);
        elements.authModal.style.display = 'flex';
    }

    function closeAuthModal() {
        if (elements.authModal) elements.authModal.style.display = 'none';
    }

    function switchAuthTab(tab) {
        if (tab === 'register') {
            elements.tabAuthRegister.classList.add('active');
            elements.tabAuthLogin.classList.remove('active');
            elements.authPaneRegister.classList.add('active');
            elements.authPaneLogin.classList.remove('active');
        } else {
            elements.tabAuthLogin.classList.add('active');
            elements.tabAuthRegister.classList.remove('active');
            elements.authPaneLogin.classList.add('active');
            elements.authPaneRegister.classList.remove('active');
        }
    }

    function handleRegister() {
        const name = (elements.regName.value || '').trim();
        const email = (elements.regEmail.value || '').trim().toLowerCase();
        const pass = elements.regPassword.value;

        if (!name || !email || !pass) {
            showToast('Compila tutti i campi obbligatori.');
            return;
        }
        if (pass.length < 6) {
            showToast('La password deve contenere almeno 6 caratteri.');
            return;
        }

        const db = getStoredUsers();
        if (db[email]) {
            showToast('Esiste già un account con questa email. Accedi.');
            switchAuthTab('login');
            elements.loginEmail.value = email;
            return;
        }

        const newUser = {
            id: 'user_' + Date.now(),
            name: name,
            email: email,
            password: pass, // Local client demo authentication
            isPro: false,
            registeredAt: new Date().toISOString()
        };

        setActiveSession(newUser);
        state.user = newUser;
        closeAuthModal();
        updateAuthAndProUI();
        showToast(`🎉 Benvenuto ${name}! Account creato con successo.`);
    }

    function handleLogin() {
        const email = (elements.loginEmail.value || '').trim().toLowerCase();
        const pass = elements.loginPassword.value;

        if (!email || !pass) {
            showToast('Inserisci email e password.');
            return;
        }

        const db = getStoredUsers();
        const existing = db[email];

        if (existing) {
            if (existing.password && existing.password !== pass) {
                showToast('Password errata. Riprova.');
                return;
            }
            setActiveSession(existing);
            state.user = existing;
            closeAuthModal();
            updateAuthAndProUI();
            showToast(`Bentornato, ${existing.name || existing.email}!`);
        } else {
            // Auto-provision demo account if not found
            const newUser = {
                id: 'user_' + Date.now(),
                name: email.split('@')[0],
                email: email,
                password: pass,
                isPro: false,
                registeredAt: new Date().toISOString()
            };
            setActiveSession(newUser);
            state.user = newUser;
            closeAuthModal();
            updateAuthAndProUI();
            showToast(`Accesso effettuato come ${newUser.name}.`);
        }
    }

    function handleLogout() {
        setActiveSession(null);
        state.user = null;
        state.isPro = false;
        state.uploadedLogo = null;
        state.presetLogo = null;
        updateAuthAndProUI();
        showToast('Disconnessione effettuata. Le funzioni PRO sono state bloccate.');
    }

    // -------------------------------------------------------------------------
    // PRO Subscription Purchase Flow ($5/year)
    // -------------------------------------------------------------------------
    function openProModal() {
        if (!elements.proModal) return;

        // Verify if user is registered and logged in
        if (!state.user) {
            if (elements.proModalUnauthWarning) elements.proModalUnauthWarning.style.display = 'block';
            if (elements.proModalUserInfo) elements.proModalUserInfo.style.display = 'none';
            if (elements.proModalCheckoutFields) elements.proModalCheckoutFields.style.opacity = '0.4';
            if (elements.confirmProPurchaseBtn) elements.confirmProPurchaseBtn.disabled = true;
        } else {
            if (elements.proModalUnauthWarning) elements.proModalUnauthWarning.style.display = 'none';
            if (elements.proModalUserInfo) {
                elements.proModalUserInfo.style.display = 'block';
                elements.proModalUserEmail.textContent = `${state.user.name || ''} (${state.user.email})`;
            }
            if (elements.proModalCheckoutFields) elements.proModalCheckoutFields.style.opacity = '1';
            if (elements.confirmProPurchaseBtn) elements.confirmProPurchaseBtn.disabled = false;
        }

        elements.proModal.style.display = 'flex';
    }

    function activateProPlanForUser() {
        if (!state.user) {
            if (elements.proModal) elements.proModal.style.display = 'none';
            openAuthModal('register');
            showToast('⚠️ Registrati prima di completare l\'acquisto dell\'abbonamento PRO.');
            return;
        }

        // Calculate 1 year expiry
        const now = new Date();
        now.setFullYear(now.getFullYear() + 1);
        const expiryDateStr = now.toLocaleDateString('it-IT');

        state.user.isPro = true;
        state.user.proExpires = expiryDateStr;
        setActiveSession(state.user);

        if (elements.proModal) elements.proModal.style.display = 'none';
        updateAuthAndProUI();
        showToast(`👑 Abbonamento PRO attivato per 1 anno! Benvenuto nella versione professionale.`);
    }

    function handleProPurchaseCheckout() {
        if (!state.user) {
            if (elements.proModal) elements.proModal.style.display = 'none';
            openAuthModal('register');
            showToast('⚠️ Registrati o accedi prima per associare il tuo abbonamento PRO.');
            return;
        }

        const config = window.QR_CONFIG?.payments;
        const mode = config?.mode || 'payment_links';

        if (mode === 'payment_links' && config?.stripe?.proPaymentLinkUrl) {
            let checkoutUrl = config.stripe.proPaymentLinkUrl;
            const hasQuery = checkoutUrl.includes('?');
            const params = new URLSearchParams();
            if (state.user.email) params.append('prefilled_email', state.user.email);
            if (state.user.id) params.append('client_reference_id', state.user.id);
            const queryStr = params.toString();
            if (queryStr) {
                checkoutUrl += (hasQuery ? '&' : '?') + queryStr;
            }

            if (elements.proModal) elements.proModal.style.display = 'none';
            showToast('💳 Apertura checkout sicuro di Stripe (5$/anno)...');
            setTimeout(() => {
                window.open(checkoutUrl, '_blank');
            }, 600);
        } else {
            activateProPlanForUser();
        }
    }

    // -------------------------------------------------------------------------
    // Setup Event Listeners
    // -------------------------------------------------------------------------
    function initEvents() {
        // 1. Tab Switching
        elements.tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.tabButtons.forEach(b => b.classList.remove('active'));
                elements.tabPanes.forEach(p => p.classList.remove('active'));

                btn.classList.add('active');
                state.activeTab = btn.getAttribute('data-tab');
                const targetPane = document.getElementById(`pane-${state.activeTab}`);
                if (targetPane) targetPane.classList.add('active');

                if (state.frameStyle !== 'none') {
                    if (state.activeTab === 'wifi') state.frameText = 'CONNETTITI AL WI-FI';
                    else if (state.activeTab === 'social') state.frameText = 'SEGUIMI SUI SOCIAL';
                    else state.frameText = 'SCAN ME';
                    if (elements.inputFrameText) elements.inputFrameText.value = state.frameText;
                }

                renderQR();
            });
        });

        // 2. URL Input
        if (elements.inputUrl) {
            elements.inputUrl.addEventListener('input', (e) => {
                state.url = e.target.value;
                renderQR();
            });
        }

        // 3. Wi-Fi Inputs
        if (elements.inputWifiSsid) {
            elements.inputWifiSsid.addEventListener('input', (e) => {
                state.wifi.ssid = e.target.value;
                renderQR();
            });
        }
        if (elements.inputWifiPass) {
            elements.inputWifiPass.addEventListener('input', (e) => {
                state.wifi.password = e.target.value;
                renderQR();
            });
        }
        if (elements.inputWifiEnc) {
            elements.inputWifiEnc.addEventListener('change', (e) => {
                state.wifi.encryption = e.target.value;
                renderQR();
            });
        }
        if (elements.inputWifiHidden) {
            elements.inputWifiHidden.addEventListener('change', (e) => {
                state.wifi.hidden = e.target.checked;
                renderQR();
            });
        }
        if (elements.btnToggleWifiPass) {
            elements.btnToggleWifiPass.addEventListener('click', () => {
                const isPass = elements.inputWifiPass.type === 'password';
                elements.inputWifiPass.type = isPass ? 'text' : 'password';
                elements.btnToggleWifiPass.textContent = isPass ? 'Nascondi' : 'Mostra';
            });
        }

        // 4. Social Inputs
        if (elements.selectSocialPlatform) {
            elements.selectSocialPlatform.addEventListener('change', (e) => {
                state.social.platform = e.target.value;
                const conf = socialConfigs[state.social.platform] || { prefix: '' };
                if (elements.socialPrefix) elements.socialPrefix.textContent = conf.prefix;
                renderQR();
            });
        }
        if (elements.inputSocialHandle) {
            elements.inputSocialHandle.addEventListener('input', (e) => {
                state.social.handle = e.target.value;
                renderQR();
            });
        }

        // 5. Plain Text
        if (elements.inputText) {
            elements.inputText.addEventListener('input', (e) => {
                state.text = e.target.value;
                renderQR();
            });
        }

        // 6. Basic Color Pickers & Presets
        if (elements.colorPickerDot) {
            elements.colorPickerDot.addEventListener('input', (e) => {
                state.dotColor = e.target.value;
                renderQR();
            });
        }
        if (elements.colorPickerBg) {
            elements.colorPickerBg.addEventListener('input', (e) => {
                state.bgColor = e.target.value;
                renderQR();
            });
        }
        elements.colorPresets.forEach(btn => {
            btn.addEventListener('click', () => {
                const color = btn.getAttribute('data-color');
                state.dotColor = color;
                if (elements.colorPickerDot) elements.colorPickerDot.value = color;
                renderQR();
            });
        });
        if (elements.selectEcc) {
            elements.selectEcc.addEventListener('change', () => {
                renderQR();
            });
        }

        // 7. PRO Locked Overlay Buttons
        if (elements.btnLockAuth) {
            elements.btnLockAuth.addEventListener('click', () => {
                openAuthModal(state.user ? 'login' : 'register');
            });
        }
        if (elements.btnLockUpgrade) {
            elements.btnLockUpgrade.addEventListener('click', () => {
                openProModal();
            });
        }

        // 8. PRO Custom Logo Upload
        if (elements.logoFileInput) {
            elements.logoFileInput.addEventListener('change', (e) => {
                if (!state.isPro) {
                    showToast('🔒 Questa funzione richiede un account registrato con abbonamento PRO.');
                    openProModal();
                    return;
                }
                const file = e.target.files[0];
                if (!file) return;

                if (!file.type.startsWith('image/')) {
                    showToast('Seleziona un file immagine valido (PNG, JPG, SVG o WebP).');
                    return;
                }

                const reader = new FileReader();
                reader.onload = function(evt) {
                    const img = new Image();
                    img.onload = function() {
                        state.uploadedLogo = img;
                        state.presetLogo = null;
                        if (elements.removeLogoBtn) elements.removeLogoBtn.style.display = 'inline-flex';
                        elements.presetLogoBtns.forEach(b => b.classList.remove('active'));
                        renderQR();
                        showToast('Logo personalizzato caricato con successo!');
                    };
                    img.src = evt.target.result;
                };
                reader.readAsDataURL(file);
            });
        }

        if (elements.removeLogoBtn) {
            elements.removeLogoBtn.addEventListener('click', () => {
                state.uploadedLogo = null;
                state.presetLogo = null;
                if (elements.logoFileInput) elements.logoFileInput.value = '';
                elements.removeLogoBtn.style.display = 'none';
                elements.presetLogoBtns.forEach(b => b.classList.remove('active'));
                renderQR();
                showToast('Logo rimosso.');
            });
        }

        // Preset Logo Buttons
        elements.presetLogoBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!state.isPro) {
                    showToast('🔒 L\'inserimento di loghi richiede l\'abbonamento PRO (5$/anno).');
                    openProModal();
                    return;
                }
                const iconName = btn.getAttribute('data-icon');
                elements.presetLogoBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                if (presetSvgIcons[iconName]) {
                    state.uploadedLogo = null;
                    state.presetLogo = createSvgImage(presetSvgIcons[iconName]);
                    if (elements.removeLogoBtn) elements.removeLogoBtn.style.display = 'inline-flex';
                }
            });
        });

        // Logo Sliders
        if (elements.sliderLogoSize) {
            elements.sliderLogoSize.addEventListener('input', (e) => {
                if (!state.isPro) return;
                const val = parseFloat(e.target.value);
                state.logoSize = val / 100;
                if (elements.valLogoSize) elements.valLogoSize.textContent = `${val}%`;
                renderQR();
            });
        }
        if (elements.sliderLogoRadius) {
            elements.sliderLogoRadius.addEventListener('input', (e) => {
                if (!state.isPro) return;
                state.logoBorderRadius = parseInt(e.target.value, 10);
                if (elements.valLogoRadius) elements.valLogoRadius.textContent = `${state.logoBorderRadius}px`;
                renderQR();
            });
        }

        // 9. PRO Dots Style
        elements.dotsStyleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!state.isPro) {
                    showToast('🔒 Gli stili dei punti sono riservati agli abbonati PRO.');
                    openProModal();
                    return;
                }
                elements.dotsStyleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.dotStyle = btn.getAttribute('data-style');
                renderQR();
            });
        });

        // 10. PRO Corner Styles
        elements.cornerFrameBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!state.isPro) {
                    showToast('🔒 La personalizzazione degli angoli richiede l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                elements.cornerFrameBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.cornerFrameStyle = btn.getAttribute('data-corner');
                renderQR();
            });
        });

        elements.cornerDotBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!state.isPro) {
                    showToast('🔒 Gli stili degli angoli richiedono l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                elements.cornerDotBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.cornerDotStyle = btn.getAttribute('data-corner-dot');
                renderQR();
            });
        });

        if (elements.cornerColorPicker) {
            elements.cornerColorPicker.addEventListener('input', (e) => {
                if (!state.isPro) return;
                state.cornerColor = e.target.value;
                renderQR();
            });
        }

        // 11. PRO Gradients
        if (elements.gradientSelect) {
            elements.gradientSelect.addEventListener('change', (e) => {
                if (!state.isPro) {
                    elements.gradientSelect.value = 'none';
                    showToast('🔒 I gradienti di colore richiedono l\'abbonamento PRO (5$/anno).');
                    openProModal();
                    return;
                }
                state.gradientType = e.target.value;
                if (elements.gradientColor2Group) {
                    elements.gradientColor2Group.style.display = (state.gradientType !== 'none') ? 'block' : 'none';
                }
                renderQR();
            });
        }
        if (elements.colorPickerDot2) {
            elements.colorPickerDot2.addEventListener('input', (e) => {
                if (!state.isPro) return;
                state.dotColor2 = e.target.value;
                renderQR();
            });
        }

        // 12. PRO Transparent Background
        if (elements.toggleTransparentBg) {
            elements.toggleTransparentBg.addEventListener('change', (e) => {
                if (!state.isPro) {
                    elements.toggleTransparentBg.checked = false;
                    showToast('🔒 Lo sfondo trasparente richiede l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                state.transparentBg = e.target.checked;
                renderQR();
            });
        }

        // 13. PRO Frame / CTA
        if (elements.frameStyleSelect) {
            elements.frameStyleSelect.addEventListener('change', (e) => {
                if (!state.isPro) {
                    elements.frameStyleSelect.value = 'none';
                    showToast('🔒 Le cornici con Call To Action richiedono l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                state.frameStyle = e.target.value;
                if (elements.frameTextInputGroup) {
                    elements.frameTextInputGroup.style.display = (state.frameStyle !== 'none') ? 'block' : 'none';
                }
                renderQR();
            });
        }
        if (elements.inputFrameText) {
            elements.inputFrameText.addEventListener('input', (e) => {
                if (!state.isPro) return;
                state.frameText = e.target.value;
                renderQR();
            });
        }

        // 14. Resolution Selection (2000px & 4000px require PRO)
        if (elements.resolutionSelect) {
            elements.resolutionSelect.addEventListener('change', (e) => {
                const val = parseInt(e.target.value, 10);
                if ((val === 2000 || val === 4000) && !state.isPro) {
                    elements.resolutionSelect.value = '1000';
                    showToast('🔒 Le risoluzioni Ultra-HD 2000px e 4K richiedono l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                state.resolution = val;
            });
        }

        // 15. Download PNG
        if (elements.downloadPngBtn) {
            elements.downloadPngBtn.addEventListener('click', () => {
                downloadPNG();
            });
        }

        // 16. Download SVG (Strictly requires PRO)
        if (elements.downloadSvgBtn) {
            elements.downloadSvgBtn.addEventListener('click', () => {
                if (!state.isPro) {
                    showToast('🔒 Il download in formato vettoriale SVG richiede l\'abbonamento PRO.');
                    openProModal();
                    return;
                }
                downloadSVG();
            });
        }

        // 17. Copy to Clipboard & Print
        if (elements.copyClipboardBtn) {
            elements.copyClipboardBtn.addEventListener('click', copyToClipboard);
        }
        if (elements.printBtn) {
            elements.printBtn.addEventListener('click', printQRCode);
        }

        // 18. Voluntary Donation
        elements.donationAmountBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.donationAmountBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.donationAmount = parseFloat(btn.getAttribute('data-amount'));
                if (elements.customDonationInput) elements.customDonationInput.value = '';
            });
        });

        if (elements.customDonationInput) {
            elements.customDonationInput.addEventListener('input', (e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val) && val > 0) {
                    state.donationAmount = val;
                    elements.donationAmountBtns.forEach(b => b.classList.remove('active'));
                }
            });
        }

        elements.donationMethodBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.donationMethodBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.donationMethod = btn.getAttribute('data-method');
            });
        });

        if (elements.submitDonationBtn) {
            elements.submitDonationBtn.addEventListener('click', openDonationModal);
        }
        if (elements.closeDonationModalBtn) {
            elements.closeDonationModalBtn.addEventListener('click', () => {
                if (elements.donationModal) elements.donationModal.style.display = 'none';
            });
        }

        // 19. Auth Modal Events
        if (elements.closeAuthModalBtn) {
            elements.closeAuthModalBtn.addEventListener('click', closeAuthModal);
        }
        if (elements.tabAuthLogin) {
            elements.tabAuthLogin.addEventListener('click', () => switchAuthTab('login'));
        }
        if (elements.tabAuthRegister) {
            elements.tabAuthRegister.addEventListener('click', () => switchAuthTab('register'));
        }
        if (elements.formLogin) {
            elements.formLogin.addEventListener('submit', (e) => {
                e.preventDefault();
                handleLogin();
            });
        }
        if (elements.formRegister) {
            elements.formRegister.addEventListener('submit', (e) => {
                e.preventDefault();
                handleRegister();
            });
        }

        // 20. Pro Modal Events
        if (elements.unlockProBtn) {
            elements.unlockProBtn.addEventListener('click', openProModal);
        }
        if (elements.proStatusBadge) {
            elements.proStatusBadge.addEventListener('click', openProModal);
        }
        if (elements.closeProModalBtn) {
            elements.closeProModalBtn.addEventListener('click', () => {
                if (elements.proModal) elements.proModal.style.display = 'none';
            });
        }
        if (elements.btnProSwitchToAuth) {
            elements.btnProSwitchToAuth.addEventListener('click', () => {
                if (elements.proModal) elements.proModal.style.display = 'none';
                openAuthModal('register');
            });
        }
        if (elements.confirmProPurchaseBtn) {
            elements.confirmProPurchaseBtn.addEventListener('click', handleProPurchaseCheckout);
        }
        if (elements.applyPromoBtn) {
            elements.applyPromoBtn.addEventListener('click', () => {
                const code = (elements.promoCodeInput.value || '').trim().toUpperCase();
                if (code === 'PRO2026' || code === 'VIP' || code === 'PRO') {
                    activateProPlanForUser();
                } else {
                    showToast('Codice coupon non valido. Prova "PRO2026" per testare.');
                }
            });
        }

        // Google Sign-In & Password Reset
        if (elements.btnGoogleAuth) {
            elements.btnGoogleAuth.addEventListener('click', handleGoogleAuth);
        }
        if (elements.btnGoogleAuthReg) {
            elements.btnGoogleAuthReg.addEventListener('click', handleGoogleAuth);
        }
        if (elements.linkForgotPassword) {
            elements.linkForgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                const email = (elements.loginEmail ? elements.loginEmail.value : '').trim();
                if (email) {
                    showToast(`📧 Se l'account ${email} esiste, riceverai a breve un'email per reimpostare la password.`);
                } else {
                    showToast('📧 Inserisci prima il tuo indirizzo email nel campo.');
                }
            });
        }

        // 21. Theme Toggle
        if (elements.themeToggle) {
            elements.themeToggle.addEventListener('click', toggleTheme);
        }

        // 22. Cookie Consent Events
        if (elements.btnCookieAcceptAll) {
            elements.btnCookieAcceptAll.addEventListener('click', () => saveCookiePreferences(true, true));
        }
        if (elements.btnCookieRejectAll) {
            elements.btnCookieRejectAll.addEventListener('click', () => saveCookiePreferences(false, false));
        }
        if (elements.btnCookiePreferences) {
            elements.btnCookiePreferences.addEventListener('click', openCookiePreferencesModal);
        }
        if (elements.linkCookiePreferencesBanner) {
            elements.linkCookiePreferencesBanner.addEventListener('click', openCookiePreferencesModal);
        }
        if (elements.linkCookiePolicyBanner) {
            elements.linkCookiePolicyBanner.addEventListener('click', () => openLegalModal('cookie'));
        }
        if (elements.cookieFloatingTrigger) {
            elements.cookieFloatingTrigger.addEventListener('click', openCookiePreferencesModal);
        }
        if (elements.closeCookiePrefModal) {
            elements.closeCookiePrefModal.addEventListener('click', () => {
                if (elements.cookiePreferencesModal) elements.cookiePreferencesModal.style.display = 'none';
            });
        }
        if (elements.btnSaveCookiePreferences) {
            elements.btnSaveCookiePreferences.addEventListener('click', () => {
                const analytics = elements.cookieOptAnalytics ? elements.cookieOptAnalytics.checked : false;
                const marketing = elements.cookieOptMarketing ? elements.cookieOptMarketing.checked : false;
                saveCookiePreferences(analytics, marketing);
            });
        }
        if (elements.btnPrefAcceptAll) {
            elements.btnPrefAcceptAll.addEventListener('click', () => saveCookiePreferences(true, true));
        }
        if (elements.btnPrefRejectAll) {
            elements.btnPrefRejectAll.addEventListener('click', () => saveCookiePreferences(false, false));
        }

        // 23. Legal Pages Modal Events
        if (elements.closeLegalModalBtn) {
            elements.closeLegalModalBtn.addEventListener('click', () => {
                if (elements.legalModal) elements.legalModal.style.display = 'none';
            });
        }
        if (elements.tabLegalPrivacy) {
            elements.tabLegalPrivacy.addEventListener('click', () => switchLegalTab('privacy'));
        }
        if (elements.tabLegalCookie) {
            elements.tabLegalCookie.addEventListener('click', () => switchLegalTab('cookie'));
        }
        if (elements.tabLegalTerms) {
            elements.tabLegalTerms.addEventListener('click', () => switchLegalTab('terms'));
        }
        if (elements.btnFooterPrivacy) {
            elements.btnFooterPrivacy.addEventListener('click', () => openLegalModal('privacy'));
        }
        if (elements.btnFooterCookie) {
            elements.btnFooterCookie.addEventListener('click', () => openLegalModal('cookie'));
        }
        if (elements.btnFooterTerms) {
            elements.btnFooterTerms.addEventListener('click', () => openLegalModal('terms'));
        }

        // Close Modals on backdrop click
        window.addEventListener('click', (e) => {
            if (e.target === elements.donationModal) elements.donationModal.style.display = 'none';
            if (e.target === elements.proModal) elements.proModal.style.display = 'none';
            if (e.target === elements.authModal) elements.authModal.style.display = 'none';
            if (e.target === elements.cookiePreferencesModal) elements.cookiePreferencesModal.style.display = 'none';
            if (e.target === elements.legalModal) elements.legalModal.style.display = 'none';
        });
    }

    // -------------------------------------------------------------------------
    // Downloads: PNG & SVG
    // -------------------------------------------------------------------------
    function downloadPNG() {
        const payload = getQrPayload();
        const exportCanvas = document.createElement('canvas');
        const scale = (state.resolution || 1000) / 800;
        const isProActive = state.isPro;

        let activeLogo = isProActive ? (state.uploadedLogo || state.presetLogo || null) : null;
        let ecc = activeLogo ? QRCodeGenerator.CorrectLevel.H : (parseInt(elements.selectEcc.value, 10) || QRCodeGenerator.CorrectLevel.H);

        const renderer = new QRRenderer({
            text: payload,
            size: state.resolution || 1000,
            errorCorrectionLevel: ecc,
            dotStyle: isProActive ? state.dotStyle : 'square',
            dotColor: state.dotColor,
            dotColor2: state.dotColor2,
            gradientType: isProActive ? state.gradientType : 'none',
            gradientAngle: state.gradientAngle,
            bgColor: state.bgColor,
            transparentBg: isProActive ? state.transparentBg : false,
            cornerFrameStyle: isProActive ? state.cornerFrameStyle : 'square',
            cornerDotStyle: isProActive ? state.cornerDotStyle : 'square',
            cornerColor: isProActive ? state.cornerColor : '',
            logoImage: activeLogo,
            logoSize: state.logoSize,
            logoBorderRadius: state.logoBorderRadius * scale,
            logoBgColor: state.logoBgColor,
            frameStyle: isProActive ? state.frameStyle : 'none',
            frameText: state.frameText,
            frameColor: state.frameColor,
            frameTextColor: state.frameTextColor
        });

        renderer.renderCanvas(exportCanvas, 1);

        const link = document.createElement('a');
        link.download = `qrcode_${state.activeTab}_${Date.now()}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
        showToast(`Immagine PNG (${state.resolution}x${state.resolution}px) scaricata!`);
    }

    function downloadSVG() {
        if (!state.isPro) {
            showToast('🔒 Il download in formato vettoriale SVG richiede l\'abbonamento PRO.');
            openProModal();
            return;
        }

        const payload = getQrPayload();
        const renderer = new QRRenderer({
            text: payload,
            size: 1000,
            errorCorrectionLevel: QRCodeGenerator.CorrectLevel.H,
            dotStyle: state.dotStyle,
            dotColor: state.dotColor,
            bgColor: state.bgColor,
            transparentBg: state.transparentBg,
            cornerFrameStyle: state.cornerFrameStyle,
            cornerDotStyle: state.cornerDotStyle,
            cornerColor: state.cornerColor
        });

        const svgContent = renderer.toSVGString();
        const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `qrcode_${state.activeTab}_vector.svg`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        showToast('File vettoriale SVG scaricato con successo!');
    }

    function copyToClipboard() {
        if (!navigator.clipboard || !window.ClipboardItem) {
            showToast('Funzione di copia non supportata su questo browser. Scarica il file PNG.');
            return;
        }

        elements.qrCanvas.toBlob(blob => {
            if (!blob) return;
            const item = new ClipboardItem({ 'image/png': blob });
            navigator.clipboard.write([item]).then(() => {
                showToast('✅ Codice QR copiato negli appunti!');
            }).catch(err => {
                console.error(err);
                showToast('Impossibile copiare negli appunti. Usa il pulsante Scarica.');
            });
        });
    }

    function printQRCode() {
        const dataUrl = elements.qrCanvas.toDataURL('image/png');
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            showToast('Popup bloccato dal browser. Permetti i popup per stampare.');
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Stampa Codice QR - QR Studio</title>
                <style>
                    body {
                        font-family: system-ui, -apple-system, sans-serif;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        min-height: 90vh;
                        margin: 0;
                        padding: 20px;
                        color: #1e293b;
                    }
                    .print-card {
                        text-align: center;
                        border: 2px dashed #cbd5e1;
                        padding: 40px;
                        border-radius: 20px;
                        max-width: 480px;
                    }
                    img {
                        max-width: 340px;
                        height: auto;
                        margin-bottom: 20px;
                    }
                    h2 { margin: 0 0 10px; font-size: 22px; }
                    p { margin: 0; color: #64748b; font-size: 14px; word-break: break-all; }
                </style>
            </head>
            <body>
                <div class="print-card">
                    <img src="${dataUrl}" alt="QR Code" />
                    <h2>Scansiona per visualizzare</h2>
                    <p>${elements.scanDecodedText ? elements.scanDecodedText.textContent : ''}</p>
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        window.onafterprint = function() { window.close(); };
                    };
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }

    // -------------------------------------------------------------------------
    // Donation Handlers
    // -------------------------------------------------------------------------
    function openDonationModal() {
        const amount = state.donationAmount || 5;
        const method = state.donationMethod || 'stripe';
        const modalAmountSpan = document.getElementById('modal-donation-amount');
        const modalMethodSpan = document.getElementById('modal-donation-method');

        if (modalAmountSpan) modalAmountSpan.textContent = `${amount.toFixed(2)}$`;
        if (modalMethodSpan) modalMethodSpan.textContent = method.toUpperCase();

        if (elements.donationModal) elements.donationModal.style.display = 'flex';
    }

    function handleDonationCheckout() {
        const amount = state.donationAmount || 5;
        const method = state.donationMethod || 'stripe';
        const config = window.QR_CONFIG?.payments;

        if (elements.donationModal) elements.donationModal.style.display = 'none';

        if (method === 'stripe') {
            const stripeLink = config?.stripe?.donationPaymentLinkUrl;
            if (stripeLink && !stripeLink.includes('TUO_') && !stripeLink.includes('placeholder')) {
                showToast(`💖 Apertura checkout Stripe per donazione di ${amount}$...`);
                setTimeout(() => {
                    window.open(stripeLink, '_blank');
                }, 600);
            } else {
                showToast(`💖 Grazie per la tua donazione di ${amount}$! Il tuo supporto significa tantissimo.`);
            }
        } else if (method === 'paypal') {
            const ppUser = config?.paypal?.paypalMeUsername;
            const donateUrl = config?.paypal?.donateUrl;
            if (ppUser && ppUser !== 'il_tuo_username') {
                const url = `https://www.paypal.com/paypalme/${encodeURIComponent(ppUser)}/${amount}USD`;
                showToast(`💖 Apertura PayPal.Me per donazione di ${amount}$...`);
                setTimeout(() => {
                    window.open(url, '_blank');
                }, 600);
            } else if (donateUrl && !donateUrl.includes('TUO_BUTTON_ID')) {
                window.open(donateUrl, '_blank');
            } else {
                showToast(`💖 Grazie per la tua donazione di ${amount}$!`);
            }
        } else if (method === 'satispay') {
            const satispayUrl = config?.satispay?.payUrl;
            if (satispayUrl) {
                showToast(`💖 Apertura Satispay per la donazione...`);
                setTimeout(() => {
                    window.open(satispayUrl, '_blank');
                }, 600);
            } else {
                showToast(`💖 Grazie per la tua donazione di ${amount}$!`);
            }
        }
    }

    const confirmDonationBtn = document.getElementById('btn-confirm-donation-action');
    if (confirmDonationBtn) {
        confirmDonationBtn.addEventListener('click', handleDonationCheckout);
    }

    // Google Sign-In Handler
    function handleGoogleAuth() {
        const email = prompt('Simulazione Accesso Rapido Google:\nInserisci il tuo account Google o email:', 'mario.rossi@gmail.com');
        if (email && email.includes('@')) {
            const name = email.split('@')[0].replace(/[._-]/g, ' ');
            const formattedName = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            const googleUser = {
                id: 'goog_' + Date.now(),
                name: formattedName,
                email: email.toLowerCase().trim(),
                provider: 'google',
                isPro: false,
                registeredAt: new Date().toISOString()
            };
            setActiveSession(googleUser);
            state.user = googleUser;
            closeAuthModal();
            updateAuthAndProUI();
            showToast(`🎉 Accesso completato con successo come ${googleUser.name}!`);
        }
    }

    // Check URL parameters for return after Stripe payment
    function checkPaymentReturnParams() {
        try {
            const params = new URLSearchParams(window.location.search);
            if (params.get('pro_activated') === 'true' || params.get('session_id') || params.get('payment_status') === 'success') {
                if (state.user) {
                    activateProPlanForUser();
                    showToast('🎉 Pagamento Stripe completato con successo! Il tuo piano PRO è attivo.');
                } else {
                    showToast('🎉 Pagamento ricevuto! Accedi o registrati per associare la licenza PRO.');
                    openAuthModal('login');
                }
                const cleanUrl = window.location.origin + window.location.pathname;
                window.history.replaceState({}, document.title, cleanUrl);
            }
        } catch (e) {
            console.warn(e);
        }
    }

    // -------------------------------------------------------------------------
    // Google Consent Mode v2 & Cookie Preferences Management
    // -------------------------------------------------------------------------
    const CONSENT_STORAGE_KEY = 'qr_cookie_consent_v2';

    function updateGoogleConsent(analyticsGranted, marketingGranted) {
        if (typeof window.gtag === 'function') {
            window.gtag('consent', 'update', {
                'analytics_storage': analyticsGranted ? 'granted' : 'denied',
                'ad_storage': marketingGranted ? 'granted' : 'denied',
                'ad_user_data': marketingGranted ? 'granted' : 'denied',
                'ad_personalization': marketingGranted ? 'granted' : 'denied'
            });
        }
    }

    function saveCookiePreferences(analyticsGranted, marketingGranted) {
        const consentData = {
            necessary: true,
            analytics: !!analyticsGranted,
            marketing: !!marketingGranted,
            timestamp: Date.now()
        };
        localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consentData));
        updateGoogleConsent(consentData.analytics, consentData.marketing);

        if (elements.cookieBanner) elements.cookieBanner.style.display = 'none';
        if (elements.cookiePreferencesModal) elements.cookiePreferencesModal.style.display = 'none';
        if (elements.cookieFloatingTrigger) elements.cookieFloatingTrigger.style.display = 'flex';
        showToast('Preferenze sui cookie salvate con successo.');
    }

    function checkCookieConsent() {
        try {
            const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                updateGoogleConsent(parsed.analytics, parsed.marketing);
                if (elements.cookieBanner) elements.cookieBanner.style.display = 'none';
                if (elements.cookieFloatingTrigger) elements.cookieFloatingTrigger.style.display = 'flex';
                if (elements.cookieOptAnalytics) elements.cookieOptAnalytics.checked = !!parsed.analytics;
                if (elements.cookieOptMarketing) elements.cookieOptMarketing.checked = !!parsed.marketing;
            } else {
                if (elements.cookieBanner) elements.cookieBanner.style.display = 'block';
                if (elements.cookieFloatingTrigger) elements.cookieFloatingTrigger.style.display = 'flex';
            }
        } catch (e) {
            if (elements.cookieBanner) elements.cookieBanner.style.display = 'block';
        }
    }

    function openCookiePreferencesModal() {
        try {
            const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (elements.cookieOptAnalytics) elements.cookieOptAnalytics.checked = !!parsed.analytics;
                if (elements.cookieOptMarketing) elements.cookieOptMarketing.checked = !!parsed.marketing;
            } else {
                if (elements.cookieOptAnalytics) elements.cookieOptAnalytics.checked = false;
                if (elements.cookieOptMarketing) elements.cookieOptMarketing.checked = false;
            }
        } catch (e) {}

        if (elements.cookiePreferencesModal) elements.cookiePreferencesModal.style.display = 'flex';
    }

    // -------------------------------------------------------------------------
    // Legal Pages Modal (Privacy, Cookie, Terms)
    // -------------------------------------------------------------------------
    function openLegalModal(tabName) {
        switchLegalTab(tabName || 'privacy');
        if (elements.legalModal) elements.legalModal.style.display = 'flex';
    }

    function switchLegalTab(tabName) {
        const tabs = [
            { name: 'privacy', tab: elements.tabLegalPrivacy, content: elements.legalContentPrivacy },
            { name: 'cookie', tab: elements.tabLegalCookie, content: elements.legalContentCookie },
            { name: 'terms', tab: elements.tabLegalTerms, content: elements.legalContentTerms }
        ];

        tabs.forEach(item => {
            if (item.tab && item.content) {
                if (item.name === tabName) {
                    item.tab.classList.add('active');
                    item.content.classList.add('active');
                } else {
                    item.tab.classList.remove('active');
                    item.content.classList.remove('active');
                }
            }
        });
    }

    // -------------------------------------------------------------------------
    // Utilities: Toast & Theme
    // -------------------------------------------------------------------------
    let toastTimeout = null;
    function showToast(msg) {
        if (!elements.toast || !elements.toastMessage) return;
        elements.toastMessage.textContent = msg;
        elements.toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            elements.toast.classList.remove('show');
        }, 3800);
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('qr_theme', newTheme);
        updateThemeIcon(newTheme);
    }

    function updateThemeIcon(theme) {
        if (!elements.themeIcon) return;
        if (theme === 'light') {
            elements.themeIcon.innerHTML = `<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
        } else {
            elements.themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
    }

    // Initialize Theme
    const savedTheme = localStorage.getItem('qr_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    // Initialize App & UI
    initEvents();
    updateAuthAndProUI();
    checkCookieConsent();
    checkPaymentReturnParams();
});
