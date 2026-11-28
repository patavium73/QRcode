/**
 * QR Code Custom Stylist & Renderer
 * Renders QR matrices onto HTML5 Canvas or generates scalable SVG with:
 * - Custom Dot styles (square, rounded, dots, classy)
 * - Custom Corner / Eye styles (square, rounded, circle) & independent corner color
 * - Solid colors, Linear gradients & Radial gradients
 * - Transparent background support
 * - Center logo with custom size, padding, border radius and contrast background
 * - Call-To-Action Frame (e.g., "SCAN ME", "CONNETTITI", "SEGUIMI")
 * - Lossless SVG generator & High-Resolution Canvas up to 4000x4000px
 */
(function(window) {
    'use strict';

    function QRRenderer(options) {
        this.options = Object.assign({
            text: 'https://example.com',
            size: 800,
            errorCorrectionLevel: QRCodeGenerator.CorrectLevel.H,
            // Styling options
            dotStyle: 'square', // 'square', 'rounded', 'dots', 'classy'
            dotColor: '#0f172a',
            dotColor2: '#3b82f6',
            gradientType: 'none', // 'none', 'linear', 'radial'
            gradientAngle: 45, // in degrees for linear
            bgColor: '#ffffff',
            transparentBg: false,
            // Corner Eye options
            cornerFrameStyle: 'square', // 'square', 'rounded', 'circle'
            cornerDotStyle: 'square', // 'square', 'rounded', 'circle'
            cornerColor: '', // if empty, uses dotColor
            // Logo options
            logoImage: null, // HTMLImageElement or null
            logoSize: 0.24, // 0.15 to 0.35 fraction of total QR size
            logoPadding: 8,
            logoBorderRadius: 16,
            logoBgColor: '#ffffff',
            logoClearDots: true,
            // Frame options
            frameStyle: 'none', // 'none', 'bottom-bar', 'top-bar', 'bubble'
            frameText: 'SCAN ME',
            frameColor: '#0f172a',
            frameTextColor: '#ffffff',
            quietZone: 4 // quiet zone modules
        }, options || {});
    }

    QRRenderer.prototype = {
        /**
         * Generates the raw QR Code matrix
         */
        generateMatrix: function() {
            var qr = new QRCodeGenerator(0, this.options.errorCorrectionLevel);
            qr.addData(this.options.text || 'https://example.com');
            qr.make();
            return qr;
        },

        /**
         * Checks if (r, c) is part of a Finder Pattern (7x7 corners)
         */
        isFinderPattern: function(r, c, count) {
            // Top-left
            if (r < 7 && c < 7) return true;
            // Top-right
            if (r < 7 && c >= count - 7) return true;
            // Bottom-left
            if (r >= count - 7 && c < 7) return true;
            return false;
        },

        /**
         * Checks if (r, c) is in the center logo exclusion zone
         */
        isLogoZone: function(r, c, count) {
            if (!this.options.logoImage || !this.options.logoClearDots) return false;
            // Logo fraction roughly in modules
            var logoModSize = Math.ceil(count * this.options.logoSize);
            // Ensure margin
            logoModSize += 1;
            var start = Math.floor((count - logoModSize) / 2);
            var end = start + logoModSize;
            return (r >= start && r < end && c >= start && c < end);
        },

        /**
         * Render onto a Target Canvas
         */
        renderCanvas: function(canvas, scaleFactor) {
            scaleFactor = scaleFactor || 1;
            var qr = this.generateMatrix();
            var count = qr.getModuleCount();
            var quiet = this.options.quietZone;
            var totalMods = count + quiet * 2;
            
            var targetWidth = (this.options.size || 800) * scaleFactor;
            var hasFrame = this.options.frameStyle !== 'none' && this.options.frameText;
            var frameHeight = hasFrame ? Math.round(targetWidth * 0.18) : 0;
            var targetHeight = targetWidth + frameHeight;

            canvas.width = targetWidth;
            canvas.height = targetHeight;
            var ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            // Background
            if (!this.options.transparentBg) {
                ctx.fillStyle = this.options.bgColor;
                ctx.fillRect(0, 0, targetWidth, targetHeight);
            } else {
                ctx.clearRect(0, 0, targetWidth, targetHeight);
            }

            var qrOffsetY = (hasFrame && this.options.frameStyle === 'top-bar') ? frameHeight : 0;
            var qrAreaSize = targetWidth;
            var modSize = qrAreaSize / totalMods;
            var offsetX = quiet * modSize;
            var offsetY = qrOffsetY + quiet * modSize;

            // Prepare Fill Styles (Solid or Gradient)
            var dotFill = this.options.dotColor;
            if (this.options.gradientType === 'linear') {
                var angleRad = (this.options.gradientAngle || 45) * Math.PI / 180;
                var x1 = targetWidth / 2 - Math.cos(angleRad) * targetWidth / 2;
                var y1 = qrOffsetY + qrAreaSize / 2 - Math.sin(angleRad) * qrAreaSize / 2;
                var x2 = targetWidth / 2 + Math.cos(angleRad) * targetWidth / 2;
                var y2 = qrOffsetY + qrAreaSize / 2 + Math.sin(angleRad) * qrAreaSize / 2;
                var grad = ctx.createLinearGradient(x1, y1, x2, y2);
                grad.addColorStop(0, this.options.dotColor);
                grad.addColorStop(1, this.options.dotColor2 || this.options.dotColor);
                dotFill = grad;
            } else if (this.options.gradientType === 'radial') {
                var cx = targetWidth / 2;
                var cy = qrOffsetY + qrAreaSize / 2;
                var radGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, qrAreaSize * 0.65);
                radGrad.addColorStop(0, this.options.dotColor2 || this.options.dotColor);
                radGrad.addColorStop(1, this.options.dotColor);
                dotFill = radGrad;
            }

            var cornerFill = this.options.cornerColor || dotFill;

            // Draw Data Modules
            ctx.fillStyle = dotFill;
            for (var r = 0; r < count; r++) {
                for (var c = 0; c < count; c++) {
                    if (this.isFinderPattern(r, c, count)) continue;
                    if (this.isLogoZone(r, c, count)) continue;

                    if (qr.isDark(r, c)) {
                        var x = offsetX + c * modSize;
                        var y = offsetY + r * modSize;
                        this.drawModule(ctx, x, y, modSize, this.options.dotStyle);
                    }
                }
            }

            // Draw 3 Finder Patterns (Corners)
            var corners = [
                { r: 0, c: 0 },
                { r: 0, c: count - 7 },
                { r: count - 7, c: 0 }
            ];

            for (var i = 0; i < corners.length; i++) {
                var cx = offsetX + corners[i].c * modSize;
                var cy = offsetY + corners[i].r * modSize;
                this.drawCorner(ctx, cx, cy, modSize * 7, cornerFill, this.options.bgColor, this.options.cornerFrameStyle, this.options.cornerDotStyle);
            }

            // Draw Center Logo
            if (this.options.logoImage && (this.options.logoImage.complete || this.options.logoImage.naturalWidth)) {
                this.drawLogo(ctx, targetWidth / 2, qrOffsetY + qrAreaSize / 2, qrAreaSize);
            }

            // Draw Frame & CTA Banner if enabled
            if (hasFrame) {
                this.drawFrame(ctx, targetWidth, targetHeight, frameHeight, qrOffsetY);
            }

            return canvas;
        },

        /**
         * Draw single QR data module
         */
        drawModule: function(ctx, x, y, size, style) {
            ctx.beginPath();
            var radius = size * 0.35;
            switch (style) {
                case 'dots':
                    var center = size / 2;
                    ctx.arc(x + center, y + center, size * 0.44, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'rounded':
                    this.roundRect(ctx, x + size * 0.05, y + size * 0.05, size * 0.9, size * 0.9, radius);
                    ctx.fill();
                    break;
                case 'classy':
                    // Diamond / leaf style
                    ctx.moveTo(x + size / 2, y);
                    ctx.lineTo(x + size, y + size / 2);
                    ctx.lineTo(x + size / 2, y + size);
                    ctx.lineTo(x, y + size / 2);
                    ctx.closePath();
                    ctx.fill();
                    break;
                case 'square':
                default:
                    ctx.fillRect(x, y, size + 0.3, size + 0.3); // slight overlap to prevent anti-alias gaps
                    break;
            }
        },

        /**
         * Draw Corner Finder Eye (Outer ring 7x7 modules + Inner dot 3x3 modules)
         */
        drawCorner: function(ctx, x, y, size, color, bgColor, frameStyle, dotStyle) {
            ctx.save();
            ctx.fillStyle = color;
            var mod = size / 7;

            // 1. Draw Outer Frame (7x7 modules with 5x5 hollow inside)
            ctx.beginPath();
            if (frameStyle === 'circle') {
                var center = size / 2;
                ctx.arc(x + center, y + center, size / 2, 0, Math.PI * 2);
                ctx.fill();
                // Hollow center
                ctx.fillStyle = this.options.transparentBg ? '#ffffff' : bgColor;
                ctx.beginPath();
                ctx.arc(x + center, y + center, (size - mod * 2) / 2, 0, Math.PI * 2);
                ctx.fill();
            } else if (frameStyle === 'rounded') {
                this.roundRect(ctx, x, y, size, size, mod * 2);
                ctx.fill();
                // Hollow center
                ctx.fillStyle = this.options.transparentBg ? '#ffffff' : bgColor;
                ctx.beginPath();
                this.roundRect(ctx, x + mod, y + mod, size - mod * 2, size - mod * 2, mod * 1.2);
                ctx.fill();
            } else {
                // Square
                ctx.fillRect(x, y, size, size);
                ctx.fillStyle = this.options.transparentBg ? '#ffffff' : bgColor;
                ctx.fillRect(x + mod, y + mod, size - mod * 2, size - mod * 2);
            }

            // 2. Draw Inner Core (3x3 modules centered)
            ctx.fillStyle = color;
            var innerX = x + mod * 2;
            var innerY = y + mod * 2;
            var innerSize = mod * 3;

            ctx.beginPath();
            if (dotStyle === 'circle') {
                var innerCenter = innerSize / 2;
                ctx.arc(innerX + innerCenter, innerY + innerCenter, innerSize / 2, 0, Math.PI * 2);
                ctx.fill();
            } else if (dotStyle === 'rounded') {
                this.roundRect(ctx, innerX, innerY, innerSize, innerSize, mod);
                ctx.fill();
            } else {
                ctx.fillRect(innerX, innerY, innerSize, innerSize);
            }

            ctx.restore();
        },

        /**
         * Draw Center Logo
         */
        drawLogo: function(ctx, cx, cy, totalSize) {
            var logo = this.options.logoImage;
            var logoPixelSize = totalSize * this.options.logoSize;
            var pad = this.options.logoPadding || 8;
            var boxSize = logoPixelSize + pad * 2;
            var x = cx - boxSize / 2;
            var y = cy - boxSize / 2;

            ctx.save();
            // Background container for logo contrast
            ctx.fillStyle = this.options.logoBgColor || '#ffffff';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            
            ctx.beginPath();
            this.roundRect(ctx, x, y, boxSize, boxSize, this.options.logoBorderRadius || 16);
            ctx.fill();

            // Reset shadow
            ctx.shadowColor = 'transparent';

            // Subtle border around logo box
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Clip & draw image
            ctx.beginPath();
            this.roundRect(ctx, cx - logoPixelSize / 2, cy - logoPixelSize / 2, logoPixelSize, logoPixelSize, Math.max(4, (this.options.logoBorderRadius || 16) - 4));
            ctx.clip();
            ctx.drawImage(logo, cx - logoPixelSize / 2, cy - logoPixelSize / 2, logoPixelSize, logoPixelSize);
            ctx.restore();
        },

        /**
         * Draw CTA Frame
         */
        drawFrame: function(ctx, totalWidth, totalHeight, frameHeight, qrOffsetY) {
            ctx.save();
            var text = this.options.frameText || 'SCAN ME';
            var isTop = this.options.frameStyle === 'top-bar';
            var y = isTop ? 0 : totalHeight - frameHeight;

            // Frame background
            ctx.fillStyle = this.options.frameColor || '#0f172a';
            this.roundRect(ctx, 16, y + (isTop ? 10 : 0), totalWidth - 32, frameHeight - 10, 16);
            ctx.fill();

            // Frame Text
            ctx.fillStyle = this.options.frameTextColor || '#ffffff';
            ctx.font = 'bold ' + Math.round(frameHeight * 0.38) + 'px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text.toUpperCase(), totalWidth / 2, y + (isTop ? 10 : 0) + (frameHeight - 10) / 2);

            ctx.restore();
        },

        /**
         * Helper: Rounded Rectangle
         */
        roundRect: function(ctx, x, y, w, h, r) {
            if (w < 2 * r) r = w / 2;
            if (h < 2 * r) r = h / 2;
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
            return ctx;
        },

        /**
         * Export Scalable Vector Graphics (SVG)
         */
        toSVGString: function() {
            var qr = this.generateMatrix();
            var count = qr.getModuleCount();
            var quiet = this.options.quietZone;
            var totalMods = count + quiet * 2;
            var size = 1000;
            var modSize = size / totalMods;
            var offsetX = quiet * modSize;
            var offsetY = quiet * modSize;

            var paths = [];
            var color = this.options.dotColor;
            var cornerColor = this.options.cornerColor || color;

            for (var r = 0; r < count; r++) {
                for (var c = 0; c < count; c++) {
                    if (this.isFinderPattern(r, c, count)) continue;
                    if (this.isLogoZone(r, c, count)) continue;
                    if (qr.isDark(r, c)) {
                        var x = offsetX + c * modSize;
                        var y = offsetY + r * modSize;
                        if (this.options.dotStyle === 'dots') {
                            var cx = x + modSize / 2;
                            var cy = y + modSize / 2;
                            paths.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (modSize * 0.44) + '" fill="' + color + '"/>');
                        } else if (this.options.dotStyle === 'rounded') {
                            paths.push('<rect x="' + x + '" y="' + y + '" width="' + modSize + '" height="' + modSize + '" rx="' + (modSize * 0.35) + '" fill="' + color + '"/>');
                        } else {
                            paths.push('<rect x="' + x + '" y="' + y + '" width="' + modSize + '" height="' + modSize + '" fill="' + color + '"/>');
                        }
                    }
                }
            }

            // Add Finder Corners in SVG
            var corners = [
                { r: 0, c: 0 },
                { r: 0, c: count - 7 },
                { r: count - 7, c: 0 }
            ];

            for (var i = 0; i < corners.length; i++) {
                var cx = offsetX + corners[i].c * modSize;
                var cy = offsetY + corners[i].r * modSize;
                var cSize = modSize * 7;
                var mod = modSize;
                
                // Outer ring
                paths.push('<path fill-rule="evenodd" d="M ' + cx + ' ' + cy + ' h ' + cSize + ' v ' + cSize + ' h -' + cSize + ' Z M ' + (cx + mod) + ' ' + (cy + mod) + ' v ' + (cSize - 2 * mod) + ' h ' + (cSize - 2 * mod) + ' v -' + (cSize - 2 * mod) + ' Z" fill="' + cornerColor + '"/>');
                // Inner core
                paths.push('<rect x="' + (cx + 2 * mod) + '" y="' + (cy + 2 * mod) + '" width="' + (3 * mod) + '" height="' + (3 * mod) + '" fill="' + cornerColor + '"/>');
            }

            var bg = this.options.transparentBg ? '' : '<rect width="100%" height="100%" fill="' + this.options.bgColor + '"/>';
            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' + bg + paths.join('') + '</svg>';
        }
    };

    window.QRRenderer = QRRenderer;

})(typeof window !== 'undefined' ? window : this);
