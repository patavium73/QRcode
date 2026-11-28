/**
 * QR Studio - Application Controller
 * Handles user interactions, QR data encoding, real-time preview,
 * PRO feature unlocks ($5/yr), donation modal, and file exports.
 */
document.addEventListener('DOMContentLoaded', function() {
    'use strict';

    // App State
    const state = {
        activeTab: 'url',
        isPro: localStorage.getItem('qr_pro_unlocked') === 'true',
        proPreviewMode: true, // Allows users to test PRO features in real-time
        resolution: 1000,
        uploadedLogo: null,
        presetLogo: null,
        // Active data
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
        // Style Options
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
        themeToggle: document.getElementById('theme-toggle'),
        themeIcon: document.getElementById('theme-icon'),
        
        // Tabs
        tabButtons: document.querySelectorAll('.tab-btn'),
        tabPanes: document.querySelectorAll('.tab-pane'),
        
        // URL inputs
        inputUrl: document.getElementById('input-url'),
        
        // WiFi inputs
        inputWifiSsid: document.getElementById('wifi-ssid'),
        inputWifiPass: document.getElementById('wifi-password'),
        inputWifiEnc: document.getElementById('wifi-encryption'),
        inputWifiHidden: document.getElementById('wifi-hidden'),
        btnToggleWifiPass: document.getElementById('toggle-wifi-pass'),
        
        // Social inputs
        selectSocialPlatform: document.getElementById('social-platform'),
        inputSocialHandle: document.getElementById('social-handle'),
        socialPrefix: document.getElementById('social-prefix'),
        
        // Text inputs
        inputText: document.getElementById('input-text'),
        
        // Basic Customization
        colorPickerDot: document.getElementById('dot-color'),
        colorPickerBg: document.getElementById('bg-color'),
        colorPresets: document.querySelectorAll('.color-preset'),
        selectEcc: document.getElementById('ecc-level'),
        
        // PRO Customization
        proWarningBanner: document.getElementById('pro-feature-notice'),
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
        
        // Pro modal
        unlockProBtn: document.getElementById('btn-unlock-pro'),
        proModal: document.getElementById('pro-modal'),
        closeProModalBtn: document.getElementById('close-pro-modal'),
        confirmProPurchaseBtn: document.getElementById('btn-confirm-pro-purchase'),
        promoCodeInput: document.getElementById('promo-code-input'),
        applyPromoBtn: document.getElementById('btn-apply-promo')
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

    // Built-in SVG Icons for Logo Presets (stored as Image Data URLs)
    const presetSvgIcons = {
        wifi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#0f172a"><path d="M12 3c-4.97 0-9.48 2.02-12.73 5.27l1.41 1.41c2.89-2.89 6.88-4.68 11.32-4.68s8.43 1.79 11.32 4.68l1.41-1.41c-3.25-3.25-7.76-5.27-12.73-5.27zm0 6c-3.31 0-6.32 1.35-8.49 3.51l1.41 1.41c1.81-1.81 4.31-2.92 7.08-2.92s5.27 1.11 7.08 2.92l1.41-1.41c-2.17-2.16-5.18-3.51-8.49-3.51zm0 6c-1.66 0-3.16.67-4.24 1.76l4.24 4.24 4.24-4.24c-1.08-1.09-2.58-1.76-4.24-1.76z"/></svg>`,
        instagram: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#E1306C"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`,
        youtube: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
        link: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2563EB"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>`,
        heart: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#EF4444"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
        shop: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#10B981"><path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z"/></svg>`
    };

    /**
     * Convert SVG string to HTMLImageElement
     */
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

    /**
     * Compute Raw QR payload according to active tab
     */
    function getQrPayload() {
        switch (state.activeTab) {
            case 'wifi':
                const ssid = state.wifi.ssid.trim();
                const pass = state.wifi.password;
                const enc = state.wifi.encryption;
                const hid = state.wifi.hidden ? 'true' : 'false';
                // Standard WiFi QR protocol: WIFI:S:MySSID;T:WPA;P:MyPass;H:false;;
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

    /**
     * Helper to escape special characters for WiFi QR standard
     */
    function escapeWifi(str) {
        return str.replace(/\\/g, '\\\\')
                  .replace(/;/g, '\\;')
                  .replace(/:/g, '\\:')
                  .replace(/,/g, '\\,')
                  .replace(/"/g, '\\"');
    }

    /**
     * Update Inspector / Decoder Preview UI
     */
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

    /**
     * Main Render Routine
     */
    let renderDebounceTimer = null;
    function renderQR() {
        clearTimeout(renderDebounceTimer);
        renderDebounceTimer = setTimeout(() => {
            try {
                const payload = getQrPayload();
                updateInspector(payload);

                // Determine active logo
                let activeLogo = null;
                if (state.isPro || state.proPreviewMode) {
                    activeLogo = state.uploadedLogo || state.presetLogo || null;
                }

                // Error correction level: use High (H) automatically when logo or high styling is enabled
                let ecc = QRCodeGenerator.CorrectLevel.H;
                if (elements.selectEcc) {
                    ecc = parseInt(elements.selectEcc.value, 10);
                }
                if (activeLogo) {
                    ecc = QRCodeGenerator.CorrectLevel.H; // Crucial for scan reliability
                }

                const renderer = new QRRenderer({
                    text: payload,
                    size: 800,
                    errorCorrectionLevel: ecc,
                    // Dots styling
                    dotStyle: (state.isPro || state.proPreviewMode) ? state.dotStyle : 'square',
                    dotColor: state.dotColor,
                    dotColor2: state.dotColor2,
                    gradientType: (state.isPro || state.proPreviewMode) ? state.gradientType : 'none',
                    gradientAngle: state.gradientAngle,
                    bgColor: state.bgColor,
                    transparentBg: (state.isPro || state.proPreviewMode) ? state.transparentBg : false,
                    // Corners
                    cornerFrameStyle: (state.isPro || state.proPreviewMode) ? state.cornerFrameStyle : 'square',
                    cornerDotStyle: (state.isPro || state.proPreviewMode) ? state.cornerDotStyle : 'square',
                    cornerColor: (state.isPro || state.proPreviewMode) ? state.cornerColor : '',
                    // Logo
                    logoImage: activeLogo,
                    logoSize: state.logoSize,
                    logoBorderRadius: state.logoBorderRadius,
                    logoBgColor: state.logoBgColor,
                    // Frame
                    frameStyle: (state.isPro || state.proPreviewMode) ? state.frameStyle : 'none',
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

    /**
     * Setup Event Listeners
     */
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

                // Adjust default frame text based on tab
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

        // 7. PRO: Custom Logo Upload
        if (elements.logoFileInput) {
            elements.logoFileInput.addEventListener('change', (e) => {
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
                const val = parseFloat(e.target.value);
                state.logoSize = val / 100;
                if (elements.valLogoSize) elements.valLogoSize.textContent = `${val}%`;
                renderQR();
            });
        }
        if (elements.sliderLogoRadius) {
            elements.sliderLogoRadius.addEventListener('input', (e) => {
                state.logoBorderRadius = parseInt(e.target.value, 10);
                if (elements.valLogoRadius) elements.valLogoRadius.textContent = `${state.logoBorderRadius}px`;
                renderQR();
            });
        }

        // 8. PRO: Dots Style
        elements.dotsStyleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.dotsStyleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.dotStyle = btn.getAttribute('data-style');
                renderQR();
            });
        });

        // 9. PRO: Corners Style
        elements.cornerFrameBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.cornerFrameBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.cornerFrameStyle = btn.getAttribute('data-corner');
                renderQR();
            });
        });
        elements.cornerDotBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.cornerDotBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.cornerDotStyle = btn.getAttribute('data-corner-dot');
                renderQR();
            });
        });
        if (elements.cornerColorPicker) {
            elements.cornerColorPicker.addEventListener('input', (e) => {
                state.cornerColor = e.target.value;
                renderQR();
            });
        }

        // 10. PRO: Gradients
        if (elements.gradientSelect) {
            elements.gradientSelect.addEventListener('change', (e) => {
                state.gradientType = e.target.value;
                if (elements.gradientColor2Group) {
                    elements.gradientColor2Group.style.display = (state.gradientType !== 'none') ? 'block' : 'none';
                }
                renderQR();
            });
        }
        if (elements.colorPickerDot2) {
            elements.colorPickerDot2.addEventListener('input', (e) => {
                state.dotColor2 = e.target.value;
                renderQR();
            });
        }

        // 11. PRO: Transparent Background
        if (elements.toggleTransparentBg) {
            elements.toggleTransparentBg.addEventListener('change', (e) => {
                state.transparentBg = e.target.checked;
                renderQR();
            });
        }

        // 12. PRO: Frame / CTA
        if (elements.frameStyleSelect) {
            elements.frameStyleSelect.addEventListener('change', (e) => {
                state.frameStyle = e.target.value;
                if (elements.frameTextInputGroup) {
                    elements.frameTextInputGroup.style.display = (state.frameStyle !== 'none') ? 'block' : 'none';
                }
                renderQR();
            });
        }
        if (elements.inputFrameText) {
            elements.inputFrameText.addEventListener('input', (e) => {
                state.frameText = e.target.value;
                renderQR();
            });
        }

        // 13. Resolution Selection
        if (elements.resolutionSelect) {
            elements.resolutionSelect.addEventListener('change', (e) => {
                state.resolution = parseInt(e.target.value, 10);
            });
        }

        // 14. Download PNG
        if (elements.downloadPngBtn) {
            elements.downloadPngBtn.addEventListener('click', () => {
                downloadPNG();
            });
        }

        // 15. Download SVG
        if (elements.downloadSvgBtn) {
            elements.downloadSvgBtn.addEventListener('click', () => {
                downloadSVG();
            });
        }

        // 16. Copy to Clipboard
        if (elements.copyClipboardBtn) {
            elements.copyClipboardBtn.addEventListener('click', () => {
                copyToClipboard();
            });
        }

        // 17. Print QR
        if (elements.printBtn) {
            elements.printBtn.addEventListener('click', () => {
                printQRCode();
            });
        }

        // 18. Donation Presets & Input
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
            elements.submitDonationBtn.addEventListener('click', () => {
                openDonationModal();
            });
        }

        if (elements.closeDonationModalBtn) {
            elements.closeDonationModalBtn.addEventListener('click', () => {
                if (elements.donationModal) elements.donationModal.style.display = 'none';
            });
        }

        // 19. Pro Subscription Modal
        if (elements.unlockProBtn) {
            elements.unlockProBtn.addEventListener('click', () => {
                openProModal();
            });
        }
        if (elements.closeProModalBtn) {
            elements.closeProModalBtn.addEventListener('click', () => {
                if (elements.proModal) elements.proModal.style.display = 'none';
            });
        }
        if (elements.confirmProPurchaseBtn) {
            elements.confirmProPurchaseBtn.addEventListener('click', () => {
                activateProPlan();
            });
        }
        if (elements.applyPromoBtn) {
            elements.applyPromoBtn.addEventListener('click', () => {
                const code = (elements.promoCodeInput.value || '').trim().toUpperCase();
                if (code === 'PRO2026' || code === 'VIP' || code === 'FREE') {
                    activateProPlan();
                    showToast('Codice valido! PRO attivato con successo per 1 anno.');
                } else {
                    showToast('Codice coupon non valido. Prova "PRO2026" per testare.');
                }
            });
        }

        // 20. Theme Toggle
        if (elements.themeToggle) {
            elements.themeToggle.addEventListener('click', () => {
                toggleTheme();
            });
        }

        // Close Modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === elements.donationModal) elements.donationModal.style.display = 'none';
            if (e.target === elements.proModal) elements.proModal.style.display = 'none';
        });
    }

    /**
     * Download PNG at desired resolution
     */
    function downloadPNG() {
        const payload = getQrPayload();
        const exportCanvas = document.createElement('canvas');
        const scale = (state.resolution || 1000) / 800;

        let activeLogo = (state.isPro || state.proPreviewMode) ? (state.uploadedLogo || state.presetLogo || null) : null;
        let ecc = activeLogo ? QRCodeGenerator.CorrectLevel.H : (parseInt(elements.selectEcc.value, 10) || QRCodeGenerator.CorrectLevel.H);

        const renderer = new QRRenderer({
            text: payload,
            size: state.resolution || 1000,
            errorCorrectionLevel: ecc,
            dotStyle: (state.isPro || state.proPreviewMode) ? state.dotStyle : 'square',
            dotColor: state.dotColor,
            dotColor2: state.dotColor2,
            gradientType: (state.isPro || state.proPreviewMode) ? state.gradientType : 'none',
            gradientAngle: state.gradientAngle,
            bgColor: state.bgColor,
            transparentBg: (state.isPro || state.proPreviewMode) ? state.transparentBg : false,
            cornerFrameStyle: (state.isPro || state.proPreviewMode) ? state.cornerFrameStyle : 'square',
            cornerDotStyle: (state.isPro || state.proPreviewMode) ? state.cornerDotStyle : 'square',
            cornerColor: (state.isPro || state.proPreviewMode) ? state.cornerColor : '',
            logoImage: activeLogo,
            logoSize: state.logoSize,
            logoBorderRadius: state.logoBorderRadius * scale,
            logoBgColor: state.logoBgColor,
            frameStyle: (state.isPro || state.proPreviewMode) ? state.frameStyle : 'none',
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

    /**
     * Download Vector SVG
     */
    function downloadSVG() {
        const payload = getQrPayload();
        let ecc = QRCodeGenerator.CorrectLevel.H;

        const renderer = new QRRenderer({
            text: payload,
            size: 1000,
            errorCorrectionLevel: ecc,
            dotStyle: (state.isPro || state.proPreviewMode) ? state.dotStyle : 'square',
            dotColor: state.dotColor,
            bgColor: state.bgColor,
            transparentBg: (state.isPro || state.proPreviewMode) ? state.transparentBg : false,
            cornerFrameStyle: (state.isPro || state.proPreviewMode) ? state.cornerFrameStyle : 'square',
            cornerDotStyle: (state.isPro || state.proPreviewMode) ? state.cornerDotStyle : 'square',
            cornerColor: (state.isPro || state.proPreviewMode) ? state.cornerColor : ''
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

    /**
     * Copy PNG to System Clipboard
     */
    function copyToClipboard() {
        if (!navigator.clipboard || !window.ClipboardItem) {
            showToast('Funzionalità di copia non supportata su questo browser. Scarica il file PNG.');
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

    /**
     * Print View
     */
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

    /**
     * Donation Modal Logic
     */
    function openDonationModal() {
        const amount = state.donationAmount || 5;
        const method = state.donationMethod || 'stripe';
        const modalAmountSpan = document.getElementById('modal-donation-amount');
        const modalMethodSpan = document.getElementById('modal-donation-method');

        if (modalAmountSpan) modalAmountSpan.textContent = `${amount.toFixed(2)}$`;
        if (modalMethodSpan) modalMethodSpan.textContent = method.toUpperCase();

        if (elements.donationModal) elements.donationModal.style.display = 'flex';
    }

    /**
     * Pro Modal Logic
     */
    function openProModal() {
        if (elements.proModal) elements.proModal.style.display = 'flex';
    }

    /**
     * Activate Pro Plan ($5/year)
     */
    function activateProPlan() {
        state.isPro = true;
        localStorage.setItem('qr_pro_unlocked', 'true');
        if (elements.proStatusBadge) {
            elements.proStatusBadge.innerHTML = '⭐ PRO ATTIVO (5$/anno)';
            elements.proStatusBadge.classList.add('pro-active');
        }
        if (elements.proModal) elements.proModal.style.display = 'none';
        showToast('🎉 Complimenti! Hai sbloccato tutte le funzionalità PRO per 1 anno!');
        renderQR();
    }

    /**
     * Toast Notification
     */
    let toastTimeout = null;
    function showToast(msg) {
        if (!elements.toast || !elements.toastMessage) return;
        elements.toastMessage.textContent = msg;
        elements.toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            elements.toast.classList.remove('show');
        }, 3500);
    }

    /**
     * Dark / Light Theme Toggle
     */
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

    // Initialize Pro status badge
    if (state.isPro && elements.proStatusBadge) {
        elements.proStatusBadge.innerHTML = '⭐ PRO ATTIVO (5$/anno)';
        elements.proStatusBadge.classList.add('pro-active');
    }

    // Start App
    initEvents();
    renderQR();

    // Confirm Donation Simulation
    const confirmDonationBtn = document.getElementById('btn-confirm-donation-action');
    if (confirmDonationBtn) {
        confirmDonationBtn.addEventListener('click', () => {
            if (elements.donationModal) elements.donationModal.style.display = 'none';
            showToast(`💖 Grazie di cuore per la tua donazione di ${state.donationAmount}$! Il tuo supporto significa tantissimo.`);
        });
    }

});
