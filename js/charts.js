/**
 * Charts.js - Chart rendering utilities using Canvas and DOM
 * Convergence: The Development Economics Game
 *
 * Public API:
 *   Charts.drawRadarChart(canvasId, pillars)
 *   Charts.drawSparkline(canvasId, data, color)
 *   Charts.drawBenchmarkBars(containerId, pillars)
 *   Charts.drawGDPChart(canvasId, data)
 *   Charts.drawSectorChart(canvasId, sectors)
 */
const Charts = (() => {
    // ---- Constants ----

    const PILLAR_KEYS = [
        'income', 'institutions', 'education', 'health',
        'infrastructure', 'socialProtection', 'environment', 'innovation'
    ];

    const PILLAR_LABELS = [
        'Income', 'Institutions', 'Education', 'Health',
        'Infrastructure', 'Social Protection', 'Environment', 'Innovation'
    ];

    const SECTOR_KEYS = [
        'agriculture', 'manufacturing', 'services', 'digital', 'extractives', 'publicSector'
    ];

    const SECTOR_LABELS = [
        'Agriculture', 'Manufacturing', 'Services', 'Digital', 'Extractives', 'Public Sector'
    ];

    const SECTOR_COLORS = {
        agriculture:  '#22c55e',
        manufacturing: '#f59e0b',
        services:     '#3b82f6',
        digital:      '#8b5cf6',
        extractives:  '#ef4444',
        publicSector: '#64748b'
    };

    const GREEN = '#00c77b';
    const GREEN_FILL = 'rgba(0,199,123,0.25)';
    const GRID_COLOR = 'rgba(148,163,184,0.15)';
    const AXIS_COLOR = 'rgba(148,163,184,0.25)';
    const FONT_FAMILY = 'Inter, sans-serif';

    // ---- Utility helpers ----

    function getCanvas(canvasId) {
        const el = document.getElementById(canvasId);
        if (!el) return null;
        return el;
    }

    function getCtx(canvas) {
        if (!canvas) return null;
        return canvas.getContext('2d');
    }

    function clearCanvas(canvas, ctx) {
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function dpr() {
        return window.devicePixelRatio || 1;
    }

    /**
     * Ensure the canvas backing store matches its CSS size at device pixel ratio
     * so text and lines are sharp on retina displays.  Returns the effective
     * logical width and height (CSS pixels) which the rest of the drawing code
     * should use as the coordinate system.
     */
    function prepareCanvas(canvas) {
        const ratio = dpr();
        const cssW = canvas.width;   // treat the HTML attribute as the desired CSS size
        const cssH = canvas.height;

        // Only resize the backing store when it actually differs to avoid
        // unnecessary canvas clears.
        const needsResize =
            canvas.width !== Math.round(cssW * ratio) ||
            canvas.height !== Math.round(cssH * ratio);

        if (ratio > 1 && needsResize) {
            canvas.style.width = cssW + 'px';
            canvas.style.height = cssH + 'px';
            canvas.width = Math.round(cssW * ratio);
            canvas.height = Math.round(cssH * ratio);
        }

        const ctx = getCtx(canvas);
        if (ratio > 1) {
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        }
        return { ctx, w: cssW, h: cssH };
    }

    function barColor(value) {
        if (value < 30) return '#ef4444';
        if (value < 60) return '#f59e0b';
        return GREEN;
    }

    function barGradient(ctx, x, y, w, h, value) {
        const grad = ctx.createLinearGradient(x, y, x + w, y);
        if (value < 30) {
            grad.addColorStop(0, '#ef4444');
            grad.addColorStop(1, '#f87171');
        } else if (value < 60) {
            grad.addColorStop(0, '#f59e0b');
            grad.addColorStop(1, '#fbbf24');
        } else {
            grad.addColorStop(0, '#00c77b');
            grad.addColorStop(1, '#34d399');
        }
        return grad;
    }

    function formatDollar(val) {
        if (val >= 1000) return '$' + (val / 1000).toFixed(1) + 'T';
        if (val >= 1) return '$' + val.toFixed(1) + 'B';
        return '$' + (val * 1000).toFixed(0) + 'M';
    }

    // ---- Radar Chart ----

    function drawRadarChart(canvasId, pillars) {
        const canvas = getCanvas(canvasId);
        if (!canvas) return;

        // Read CSS size before prepareCanvas potentially changes the attribute
        const cssW = parseInt(canvas.getAttribute('width'), 10) || canvas.width;
        const cssH = parseInt(canvas.getAttribute('height'), 10) || canvas.height;

        // Reset backing store to CSS dimensions so prepareCanvas starts from a
        // known state (avoids compounding on repeated calls).
        canvas.width = cssW;
        canvas.height = cssH;

        const { ctx, w, h } = prepareCanvas(canvas);
        clearCanvas(canvas, ctx);

        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) / 2 - 40; // leave room for labels
        const numAxes = PILLAR_KEYS.length; // 8
        const angleStep = (Math.PI * 2) / numAxes;
        const startAngle = -Math.PI / 2; // top

        // Helper: point on axis at a given fraction (0-1)
        function axisPoint(index, fraction) {
            const angle = startAngle + index * angleStep;
            return {
                x: cx + radius * fraction * Math.cos(angle),
                y: cy + radius * fraction * Math.sin(angle)
            };
        }

        // Draw concentric octagonal grid lines at 25%, 50%, 75%, 100%
        const levels = [0.25, 0.5, 0.75, 1.0];
        ctx.strokeStyle = GRID_COLOR;
        ctx.lineWidth = 1;
        levels.forEach(level => {
            ctx.beginPath();
            for (let i = 0; i <= numAxes; i++) {
                const p = axisPoint(i % numAxes, level);
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            }
            ctx.closePath();
            ctx.stroke();
        });

        // Draw axis lines from center to each vertex
        ctx.strokeStyle = AXIS_COLOR;
        ctx.lineWidth = 1;
        for (let i = 0; i < numAxes; i++) {
            const p = axisPoint(i, 1);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }

        // Draw axis labels at outer edge
        ctx.fillStyle = '#ffffff';
        ctx.font = '11px ' + FONT_FAMILY;
        ctx.textBaseline = 'middle';
        for (let i = 0; i < numAxes; i++) {
            const angle = startAngle + i * angleStep;
            const labelRadius = radius + 22;
            const lx = cx + labelRadius * Math.cos(angle);
            const ly = cy + labelRadius * Math.sin(angle);

            // Align text based on position relative to center
            const cosVal = Math.cos(angle);
            if (cosVal < -0.1) ctx.textAlign = 'right';
            else if (cosVal > 0.1) ctx.textAlign = 'left';
            else ctx.textAlign = 'center';

            ctx.fillText(PILLAR_LABELS[i], lx, ly);
        }

        // Build data points
        const dataPoints = PILLAR_KEYS.map((key, i) => {
            const value = Math.max(0, Math.min(100, pillars[key] || 0));
            return {
                ...axisPoint(i, value / 100),
                value
            };
        });

        // Draw filled data polygon with gradient
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, 'rgba(0,199,123,0.35)');
        grad.addColorStop(1, GREEN_FILL);

        ctx.beginPath();
        dataPoints.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke outline
        ctx.beginPath();
        dataPoints.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.strokeStyle = GREEN;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw dots at data points and value labels
        ctx.fillStyle = GREEN;
        dataPoints.forEach((p, i) => {
            // Dot
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();

            // Value text near dot
            const angle = startAngle + i * angleStep;
            const nudge = 14;
            const tx = p.x + nudge * Math.cos(angle);
            const ty = p.y + nudge * Math.sin(angle);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px ' + FONT_FAMILY;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(Math.round(p.value)), tx, ty);
            ctx.fillStyle = GREEN; // reset for next dot
        });
    }

    // ---- Sparkline ----

    function drawSparkline(canvasId, data, color) {
        const canvas = getCanvas(canvasId);
        if (!canvas || !data || data.length === 0) return;

        const cssW = parseInt(canvas.getAttribute('width'), 10) || canvas.width;
        const cssH = parseInt(canvas.getAttribute('height'), 10) || canvas.height;
        canvas.width = cssW;
        canvas.height = cssH;

        const { ctx, w, h } = prepareCanvas(canvas);
        clearCanvas(canvas, ctx);

        const c = color || GREEN;
        const padY = 4;
        const padX = 2;
        const drawW = w - padX * 2;
        const drawH = h - padY * 2;

        const min = Math.min(...data);
        const max = Math.max(...data);
        const range = max - min || 1;

        function xPos(i) {
            return padX + (i / (data.length - 1)) * drawW;
        }
        function yPos(v) {
            return padY + drawH - ((v - min) / range) * drawH;
        }

        // Gradient fill under line
        const grad = ctx.createLinearGradient(0, padY, 0, h);
        grad.addColorStop(0, c.replace(')', ',0.35)').replace('rgb', 'rgba').replace('##', '#'));
        // Use a manual approach for hex colors
        const r = parseInt(c.slice(1, 3), 16);
        const g = parseInt(c.slice(3, 5), 16);
        const b = parseInt(c.slice(5, 7), 16);
        const gradFill = ctx.createLinearGradient(0, padY, 0, h);
        gradFill.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.3)');
        gradFill.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0.0)');

        // Fill area
        ctx.beginPath();
        ctx.moveTo(xPos(0), yPos(data[0]));
        for (let i = 1; i < data.length; i++) {
            ctx.lineTo(xPos(i), yPos(data[i]));
        }
        ctx.lineTo(xPos(data.length - 1), h);
        ctx.lineTo(xPos(0), h);
        ctx.closePath();
        ctx.fillStyle = gradFill;
        ctx.fill();

        // Stroke line
        ctx.beginPath();
        ctx.moveTo(xPos(0), yPos(data[0]));
        for (let i = 1; i < data.length; i++) {
            ctx.lineTo(xPos(i), yPos(data[i]));
        }
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();

        // End dot
        const lastX = xPos(data.length - 1);
        const lastY = yPos(data[data.length - 1]);
        ctx.beginPath();
        ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
    }

    // ---- Benchmark Bars ----

    function drawBenchmarkBars(containerId, pillars) {
        const container = document.getElementById(containerId);
        if (!container) return;

        let html = '';
        PILLAR_KEYS.forEach((key, i) => {
            const value = Math.max(0, Math.min(100, Math.round(pillars[key] || 0)));
            const color = barColor(value);
            const label = PILLAR_LABELS[i];

            html += '<div class="benchmark-bar-row" style="'
                + 'display:flex;align-items:center;gap:10px;margin-bottom:8px;'
                + 'font-family:' + FONT_FAMILY + ';font-size:12px;color:#e2e8f0;">'
                + '<span style="width:120px;text-align:right;flex-shrink:0;white-space:nowrap;">'
                + label + '</span>'
                + '<div style="flex:1;height:14px;background:rgba(148,163,184,0.1);border-radius:7px;overflow:hidden;position:relative;">'
                + '<div style="width:' + value + '%;height:100%;border-radius:7px;'
                + 'background:linear-gradient(90deg,' + color + ',' + lighten(color) + ');'
                + 'transition:width 0.5s ease;"></div>'
                + '</div>'
                + '<span style="width:50px;text-align:left;flex-shrink:0;color:#94a3b8;font-size:11px;">'
                + value + '/100</span>'
                + '</div>';
        });

        container.innerHTML = html;
    }

    function lighten(hex) {
        // Lighten a hex color for gradient end
        const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + 40);
        const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + 40);
        const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + 40);
        return '#' + r.toString(16).padStart(2, '0')
                   + g.toString(16).padStart(2, '0')
                   + b.toString(16).padStart(2, '0');
    }

    // ---- GDP Chart (Area Chart) ----

    function drawGDPChart(canvasId, data) {
        const canvas = getCanvas(canvasId);
        if (!canvas || !data || data.length === 0) return;

        const cssW = parseInt(canvas.getAttribute('width'), 10) || canvas.width;
        const cssH = parseInt(canvas.getAttribute('height'), 10) || canvas.height;
        canvas.width = cssW;
        canvas.height = cssH;

        const { ctx, w, h } = prepareCanvas(canvas);
        clearCanvas(canvas, ctx);

        const padLeft = 60;
        const padRight = 20;
        const padTop = 20;
        const padBottom = 35;
        const drawW = w - padLeft - padRight;
        const drawH = h - padTop - padBottom;

        const min = 0;
        const maxVal = Math.max(...data);
        // Round max up to a nice number
        const niceMax = niceNum(maxVal);

        function xPos(i) {
            if (data.length <= 1) return padLeft + drawW / 2;
            return padLeft + (i / (data.length - 1)) * drawW;
        }
        function yPos(v) {
            return padTop + drawH - (v / niceMax) * drawH;
        }

        // Draw horizontal grid lines
        const gridLines = 5;
        ctx.strokeStyle = GRID_COLOR;
        ctx.lineWidth = 1;
        ctx.font = '10px ' + FONT_FAMILY;
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= gridLines; i++) {
            const val = (niceMax / gridLines) * i;
            const y = yPos(val);
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(w - padRight, y);
            ctx.stroke();
            ctx.fillText(formatDollar(val), padLeft - 8, y);
        }

        // Draw area fill
        const grad = ctx.createLinearGradient(0, padTop, 0, padTop + drawH);
        grad.addColorStop(0, 'rgba(0,199,123,0.3)');
        grad.addColorStop(1, 'rgba(0,199,123,0.02)');

        ctx.beginPath();
        ctx.moveTo(xPos(0), yPos(data[0]));
        for (let i = 1; i < data.length; i++) {
            ctx.lineTo(xPos(i), yPos(data[i]));
        }
        ctx.lineTo(xPos(data.length - 1), padTop + drawH);
        ctx.lineTo(xPos(0), padTop + drawH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Stroke line
        ctx.beginPath();
        ctx.moveTo(xPos(0), yPos(data[0]));
        for (let i = 1; i < data.length; i++) {
            ctx.lineTo(xPos(i), yPos(data[i]));
        }
        ctx.strokeStyle = GREEN;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.stroke();

        // X-axis labels (year markers)
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px ' + FONT_FAMILY;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const startYear = 2025;
        // Show up to ~6 labels
        const labelInterval = Math.max(1, Math.floor(data.length / 6));
        for (let i = 0; i < data.length; i += labelInterval) {
            const year = startYear + i;
            ctx.fillText(String(year), xPos(i), padTop + drawH + 8);
        }
        // Always show the last label
        if ((data.length - 1) % labelInterval !== 0) {
            const year = startYear + data.length - 1;
            ctx.fillText(String(year), xPos(data.length - 1), padTop + drawH + 8);
        }

        // End dot
        if (data.length > 0) {
            const lastIdx = data.length - 1;
            ctx.beginPath();
            ctx.arc(xPos(lastIdx), yPos(data[lastIdx]), 4, 0, Math.PI * 2);
            ctx.fillStyle = GREEN;
            ctx.fill();
        }
    }

    function niceNum(val) {
        if (val <= 0) return 10;
        const exp = Math.floor(Math.log10(val));
        const base = Math.pow(10, exp);
        const frac = val / base;
        if (frac <= 1.2) return 1.5 * base;
        if (frac <= 2) return 2.5 * base;
        if (frac <= 3.5) return 4 * base;
        if (frac <= 5) return 6 * base;
        if (frac <= 7.5) return 8 * base;
        return 10 * base;
    }

    // ---- Sector Chart (Vertical Bars) ----

    function drawSectorChart(canvasId, sectors) {
        const canvas = getCanvas(canvasId);
        if (!canvas || !sectors) return;

        const cssW = parseInt(canvas.getAttribute('width'), 10) || canvas.width;
        const cssH = parseInt(canvas.getAttribute('height'), 10) || canvas.height;
        canvas.width = cssW;
        canvas.height = cssH;

        const { ctx, w, h } = prepareCanvas(canvas);
        clearCanvas(canvas, ctx);

        const padLeft = 50;
        const padRight = 20;
        const padTop = 20;
        const padBottom = 55;
        const drawW = w - padLeft - padRight;
        const drawH = h - padTop - padBottom;

        // Collect sector data
        const sectorData = SECTOR_KEYS.map((key, i) => ({
            key,
            label: SECTOR_LABELS[i],
            value: sectors[key] || 0,
            color: SECTOR_COLORS[key]
        }));

        const maxVal = Math.max(50, ...sectorData.map(s => s.value)); // at least 50 for scale
        const niceMaxVal = niceNum(maxVal);
        const numBars = sectorData.length;
        const barGap = 12;
        const totalGaps = (numBars - 1) * barGap;
        const barWidth = Math.min(50, (drawW - totalGaps) / numBars);
        const totalBarsWidth = numBars * barWidth + totalGaps;
        const offsetX = padLeft + (drawW - totalBarsWidth) / 2;

        // Horizontal grid lines
        const gridLines = 4;
        ctx.strokeStyle = GRID_COLOR;
        ctx.lineWidth = 1;
        ctx.font = '10px ' + FONT_FAMILY;
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= gridLines; i++) {
            const val = (niceMaxVal / gridLines) * i;
            const y = padTop + drawH - (val / niceMaxVal) * drawH;
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(w - padRight, y);
            ctx.stroke();
            ctx.fillText(Math.round(val) + '%', padLeft - 6, y);
        }

        // Draw bars
        sectorData.forEach((s, i) => {
            const x = offsetX + i * (barWidth + barGap);
            const barH = (s.value / niceMaxVal) * drawH;
            const y = padTop + drawH - barH;

            // Bar gradient
            const grad = ctx.createLinearGradient(x, y, x, padTop + drawH);
            grad.addColorStop(0, s.color);
            grad.addColorStop(1, s.color + '88'); // semi-transparent at bottom

            // Bar background
            ctx.fillStyle = 'rgba(148,163,184,0.06)';
            roundRect(ctx, x, padTop, barWidth, drawH, 4);
            ctx.fill();

            // Filled bar
            ctx.fillStyle = grad;
            roundRect(ctx, x, y, barWidth, barH, 4);
            ctx.fill();

            // Value on top of bar
            ctx.fillStyle = '#e2e8f0';
            ctx.font = 'bold 11px ' + FONT_FAMILY;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(Math.round(s.value) + '%', x + barWidth / 2, y - 4);

            // Label below
            ctx.fillStyle = '#94a3b8';
            ctx.font = '10px ' + FONT_FAMILY;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            // Rotate labels for readability
            ctx.save();
            ctx.translate(x + barWidth / 2, padTop + drawH + 8);
            ctx.rotate(Math.PI / 6); // 30 degrees
            ctx.textAlign = 'left';
            ctx.fillText(s.label, 0, 0);
            ctx.restore();
        });
    }

    function roundRect(ctx, x, y, width, height, radius) {
        if (height <= 0) {
            ctx.beginPath();
            ctx.rect(x, y, width, 0);
            return;
        }
        const r = Math.min(radius, height / 2, width / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + width - r, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + r);
        ctx.lineTo(x + width, y + height - r);
        ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
        ctx.lineTo(x + r, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    // ---- Public API ----

    return {
        drawRadarChart,
        drawSparkline,
        drawBenchmarkBars,
        drawGDPChart,
        drawSectorChart
    };
})();
