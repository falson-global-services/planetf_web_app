/*!
 * PlanetF festive overlay (reference implementation, no dependencies, ~8 KB).
 * Renders the theme from GET /api/v2/festive-theme: a banner, and snow / lights / confetti / fireworks /
 * lanterns / hearts on one canvas that sits BEHIND the page content and never takes a tap.
 *
 *   var fx = PlanetFFestive.mount(theme, { container: shell, top: headerHeight });   // shell has isolation:isolate
 *   var banner = PlanetFFestive.banner(theme, { onClose: fn });   // returns an element, you place it
 *   fx.destroy();
 *
 * Rules it keeps: pointer-events none, aria-hidden, prefers-reduced-motion = a still picture (no confetti or
 * fireworks), pauses when the tab is hidden, fewer pieces on small or slow devices, at most 30 frames a second.
 */
(function (global) {
    'use strict';

    var reduceQuery = global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function rand(a, b) { return a + Math.random() * (b - a); }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

    function sprite(size, draw) {
        var c = document.createElement('canvas');
        c.width = c.height = size;
        draw(c.getContext('2d'), size);
        return c;
    }

    function hexToRgba(hex, a) {
        var n = parseInt(hex.replace('#', ''), 16);
        return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    }

    function makeSprites(theme) {
        var p = theme.colors.primary, s = theme.colors.secondary;
        return {
            // white flakes with a soft slate shadow so they show on white pages too
            flake: sprite(24, function (g, n) {
                g.shadowColor = 'rgba(51,65,85,.5)'; g.shadowBlur = 4; g.shadowOffsetY = 1;
                g.fillStyle = '#fff'; g.beginPath(); g.arc(n / 2, n / 2, n / 2 - 6, 0, 6.283); g.fill();
            }),
            crystal: sprite(40, function (g, n) {
                g.shadowColor = 'rgba(51,65,85,.55)'; g.shadowBlur = 3; g.shadowOffsetY = 1;
                g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round';
                g.translate(n / 2, n / 2);
                for (var i = 0; i < 6; i++) {
                    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -14);
                    g.moveTo(0, -8); g.lineTo(-4, -12); g.moveTo(0, -8); g.lineTo(4, -12); g.stroke();
                    g.rotate(Math.PI / 3);
                }
            }),
            heart: sprite(32, function (g) {
                g.fillStyle = hexToRgba(p, 0.55);
                g.beginPath(); g.moveTo(16, 28);
                g.bezierCurveTo(2, 18, 2, 6, 10, 5); g.bezierCurveTo(14, 4.5, 16, 8, 16, 10);
                g.bezierCurveTo(16, 8, 18, 4.5, 22, 5); g.bezierCurveTo(30, 6, 30, 18, 16, 28);
                g.fill();
            }),
            lantern: sprite(64, function (g) {
                var glow = g.createRadialGradient(32, 38, 2, 32, 38, 30);
                glow.addColorStop(0, 'rgba(253,224,71,.55)'); glow.addColorStop(1, 'rgba(253,224,71,0)');
                g.fillStyle = glow; g.fillRect(0, 0, 64, 64);
                g.fillStyle = s; g.fillRect(25, 18, 14, 4); g.fillRect(25, 54, 14, 4);
                g.fillStyle = hexToRgba(s, 0.9);
                g.beginPath(); g.moveTo(24, 22); g.lineTo(40, 22); g.lineTo(43, 38); g.lineTo(40, 54); g.lineTo(24, 54); g.lineTo(21, 38); g.closePath(); g.fill();
                g.fillStyle = 'rgba(254,240,138,.95)'; g.fillRect(28, 27, 8, 22);
                g.strokeStyle = s; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 0); g.lineTo(32, 18); g.stroke();
            })
        };
    }

    function count(base, w, h) {
        var n = Math.round(base * Math.min(1.4, (w * h) / (1280 * 800)));
        if ((navigator.hardwareConcurrency || 4) <= 2) n = Math.round(n / 2);
        return Math.max(Math.round(base / 4), n);
    }

    function mount(theme, opts) {
        opts = opts || {};
        if (!theme || !theme.effects || !theme.effects.length) return { destroy: function () {} };
        var container = opts.container || document.body;
        var page = container === document.body || opts.fixed === true;
        var still = !!(reduceQuery && reduceQuery.matches) || opts.still === true;
        var fx = {};
        theme.effects.forEach(function (e) { fx[e] = true; });

        var canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.className = 'pf-festive-layer';
        canvas.style.cssText = 'position:' + (page ? 'fixed' : 'absolute') + ';left:0;right:0;bottom:0;top:' + (opts.top || 0) + 'px;width:100%;height:calc(100% - ' + (opts.top || 0) + 'px);' +
            'pointer-events:none;z-index:' + (opts.zIndex != null ? opts.zIndex : -1) + ';';
        container.insertBefore(canvas, container.firstChild);
        var ctx = canvas.getContext('2d');
        var sprites = makeSprites(theme);
        var palette = [theme.colors.primary, theme.colors.secondary, '#FACC15', '#FFFFFF', '#38BDF8'];
        var W = 0, H = 0, dpr = 1, items = [], bursts = [], started = Date.now(), raf = 0, last = 0, stopped = false;

        function size() {
            var r = page ? { width: global.innerWidth, height: global.innerHeight - (opts.top || 0) } : canvas.getBoundingClientRect();
            dpr = Math.min(2, global.devicePixelRatio || 1);
            W = Math.max(1, r.width); H = Math.max(1, r.height);
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function seed() {
            items = [];
            var i;
            if (fx.snow) for (i = 0; i < count(70, W, H); i++) items.push({ t: 'snow', x: rand(0, W), y: rand(-H, H), r: rand(3, 9), vy: rand(18, 46), sway: rand(0, 6.28), vx: rand(-8, 8) });
            if (fx.hearts) for (i = 0; i < count(14, W, H); i++) items.push({ t: 'heart', x: rand(0, W), y: rand(0, H + 80), r: rand(14, 30), vy: -rand(10, 24), sway: rand(0, 6.28) });
            if (fx.confetti && !still) for (i = 0; i < count(160, W, H); i++) items.push({ t: 'confetti', x: rand(0, W), y: rand(-H * 0.6, -10), w: rand(6, 10), h: rand(10, 16), vy: rand(90, 170), vx: rand(-25, 25), a: rand(0, 6.28), va: rand(-5, 5), c: pick(palette) });
            if (fx.lanterns) {
                var n = W < 600 ? 3 : 5;
                for (i = 0; i < n; i++) items.push({ t: 'lantern', x: (i + 0.5) * W / n, len: rand(6, Math.min(60, H * 0.08)), r: Math.max(28, Math.min(W < 600 ? 40 : 56, H * 0.3)), sway: rand(0, 6.28) });
            }
        }

        function lights(time) {
            var gap = W < 600 ? 34 : 44, sag = 12, colors = ['#EF4444', '#FACC15', '#22C55E', '#3B82F6', '#F97316'];
            ctx.strokeStyle = 'rgba(30,41,59,.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
            for (var x = 0; x <= W + gap; x += gap) {
                var x2 = x + gap;
                if (x === 0) ctx.moveTo(0, 4);
                ctx.quadraticCurveTo(x + gap / 2, 4 + sag * 2, x2, 4);
            }
            ctx.stroke();
            var k = 0;
            for (x = gap / 2; x <= W; x += gap, k++) {
                var on = still || ((k + Math.floor(time / 700)) % 3 !== 0);
                var c = colors[k % colors.length], y = 4 + sag;
                if (on) {
                    var g = ctx.createRadialGradient(x, y + 6, 0, x, y + 6, 14);
                    g.addColorStop(0, hexToRgba(c, 0.55)); g.addColorStop(1, hexToRgba(c, 0));
                    ctx.fillStyle = g; ctx.fillRect(x - 14, y - 8, 28, 28);
                }
                ctx.fillStyle = '#334155'; ctx.fillRect(x - 2.5, y - 3, 5, 4);
                ctx.fillStyle = on ? c : hexToRgba(c, 0.45);
                ctx.beginPath(); ctx.ellipse(x, y + 6, 4.5, 7, 0, 0, 6.283); ctx.fill();
            }
        }

        function burst() {
            var x = rand(W * 0.15, W * 0.85), y = rand(H * 0.12, H * 0.45), c = pick(palette.slice(0, 3).concat(['#FACC15', '#F472B6']));
            var sparks = [];
            for (var i = 0; i < 46; i++) { var a = i / 46 * 6.283, v = rand(60, 150); sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
            bursts.push({ sparks: sparks, c: c, life: 1 });
        }

        var nextBurst = 0;
        function frame(now) {
            if (stopped) return;
            raf = global.requestAnimationFrame(frame);
            if (document.hidden || now - last < 33) return;          // 30 fps cap; nothing while the tab is hidden
            var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
            draw(now, dt);
        }

        function draw(now, dt) {
            var age = (Date.now() - started) / 1000;
            ctx.clearRect(0, 0, W, H);
            for (var i = 0; i < items.length; i++) {
                var p = items[i];
                if (p.t === 'snow') {
                    p.sway += dt; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.sway) * 10) * dt;
                    if (p.y > H + 10) { p.y = -10; p.x = rand(0, W); }
                    ctx.globalAlpha = 0.95;
                    if (p.r > 7.5) ctx.drawImage(sprites.crystal, p.x - p.r * 1.4, p.y - p.r * 1.4, p.r * 2.8, p.r * 2.8);
                    else ctx.drawImage(sprites.flake, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
                } else if (p.t === 'heart') {
                    p.sway += dt; p.y += p.vy * dt;
                    if (p.y < -40) { p.y = H + 30; p.x = rand(0, W); }
                    ctx.globalAlpha = 0.8; ctx.drawImage(sprites.heart, p.x + Math.sin(p.sway) * 12 - p.r / 2, p.y - p.r / 2, p.r, p.r);
                } else if (p.t === 'confetti') {
                    p.y += p.vy * dt; p.x += p.vx * dt; p.a += p.va * dt;
                    if (p.y > H + 20) continue;
                    ctx.globalAlpha = Math.max(0, Math.min(1, (11 - age) / 2));   // fades out after about 10 seconds
                    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c;
                    ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.a * 1.7)), p.w, p.h * Math.abs(Math.cos(p.a * 1.7)) + 1); ctx.restore();
                } else if (p.t === 'lantern') {
                    p.sway += dt * 0.9;
                    var ang = Math.sin(p.sway) * 0.06;
                    ctx.globalAlpha = 0.95; ctx.save(); ctx.translate(p.x, 0); ctx.rotate(ang);
                    ctx.strokeStyle = 'rgba(120,53,15,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.len); ctx.stroke();
                    ctx.drawImage(sprites.lantern, -p.r / 2, p.len - p.r * 0.28, p.r, p.r); ctx.restore();
                }
            }
            ctx.globalAlpha = 1;
            if (fx.fireworks && !still) {
                if (age < 12 && now > nextBurst) { burst(); nextBurst = now + rand(450, 1100); }
                for (var b = bursts.length - 1; b >= 0; b--) {
                    var f = bursts[b]; f.life -= dt * 0.75;
                    if (f.life <= 0) { bursts.splice(b, 1); continue; }
                    ctx.fillStyle = hexToRgba(f.c, Math.max(0, f.life));
                    for (var s = 0; s < f.sparks.length; s++) {
                        var k = f.sparks[s]; k.x += k.vx * dt; k.y += k.vy * dt; k.vy += 60 * dt; k.vx *= 0.985; k.vy *= 0.985;
                        ctx.beginPath(); ctx.arc(k.x, k.y, 2.2, 0, 6.283); ctx.fill();
                    }
                }
            }
            if (fx.lights) lights(now);
        }

        size(); seed();
        if (still) {
            draw(0, 0);                       // one still picture, no animation
        } else {
            raf = global.requestAnimationFrame(frame);
        }

        var t;
        function onResize() { clearTimeout(t); t = setTimeout(function () { size(); seed(); if (still) draw(0, 0); }, 150); }
        global.addEventListener('resize', onResize);
        function onMotion() { destroy(); handle.inner = mount(theme, opts); }
        if (reduceQuery && reduceQuery.addEventListener) reduceQuery.addEventListener('change', onMotion);

        function destroy() {
            stopped = true; global.cancelAnimationFrame(raf);
            global.removeEventListener('resize', onResize);
            if (reduceQuery && reduceQuery.removeEventListener) reduceQuery.removeEventListener('change', onMotion);
            if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
            if (handle.inner) handle.inner.destroy();
        }
        var handle = { destroy: destroy, inner: null };
        return handle;
    }

    /** The banner as an element. Text via textContent only (never innerHTML). Link must be a site path. */
    function banner(theme, opts) {
        opts = opts || {};
        if (!theme || !theme.banner || !theme.banner.text) return null;
        var el = document.createElement('div');
        el.className = 'pf-festive-banner';
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', theme.name);
        el.style.cssText = 'position:relative;display:flex;align-items:center;gap:12px;padding:10px 44px 10px 14px;' +
            'background:' + theme.colors.primary + ';color:' + theme.colors.on_primary + ';border-bottom:3px solid ' + theme.colors.secondary + ';' +
            'font:500 14px/1.4 Inter,system-ui,sans-serif;overflow:hidden;';
        if (theme.mascot) {
            var img = document.createElement('img');
            img.src = theme.mascot.url; img.alt = ''; img.width = 40; img.height = 40;
            img.style.cssText = 'flex:none;width:40px;height:40px;';
            el.appendChild(img);
        }
        var text = document.createElement('span');
        text.textContent = theme.banner.text;
        text.style.cssText = 'flex:1;min-width:0;';
        el.appendChild(text);
        if (theme.banner.link && /^\/(?!\/)/.test(theme.banner.link)) {
            var a = document.createElement('a');
            a.href = (opts.linkBase || '') + theme.banner.link; a.textContent = opts.linkText || 'See deals';
            a.style.cssText = 'flex:none;color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;';
            el.appendChild(a);
        }
        if (opts.onClose !== false) {
            var x = document.createElement('button');
            x.type = 'button'; x.setAttribute('aria-label', 'Hide this message');
            x.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
            x.style.cssText = 'position:absolute;right:6px;top:50%;transform:translateY(-50%);width:32px;height:32px;display:grid;place-items:center;' +
                'border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer;';
            x.addEventListener('click', function () {
                try { localStorage.setItem('pf-festive-hidden', theme.version); } catch (e) {}
                el.parentNode && el.parentNode.removeChild(el);
                if (typeof opts.onClose === 'function') opts.onClose();
            });
            el.appendChild(x);
        }
        return el;
    }

    function hidden(theme) {
        try { return !!theme && localStorage.getItem('pf-festive-hidden') === theme.version; } catch (e) { return false; }
    }

    global.PlanetFFestive = { mount: mount, banner: banner, bannerHidden: hidden };
})(window);
