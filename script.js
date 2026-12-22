(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var root = document.documentElement;
    var skipIntro = root.classList.contains('skip-intro'); // set in <head> when the visitor already saw the intro

    /* ----- Preloader: types "Hi, I am Yonas" then lifts like a curtain ----- */
    var pre = document.getElementById('preloader');
    var preA = document.getElementById('preA');
    var preB = document.getElementById('preB');
    var preBar = document.getElementById('preBar');
    var preWave = document.getElementById('preWave');
    var MSG = 'Hi, I am Yonas';
    var SPLIT = 9; // "Hi, I am " is coloured white, "Yonas" gets the accent colour
    var finished = false, typedDone = false, pageLoaded = document.readyState === 'complete';

    function countUp() {
        document.querySelectorAll('[data-count]').forEach(function (el) {
            var end = parseInt(el.getAttribute('data-count'), 10) || 0;
            if (reduceMotion || end === 0) { el.textContent = end; return; }
            var n = 0;
            el.textContent = '0';
            var t = setInterval(function () {
                n += 1; el.textContent = n;
                if (n >= end) clearInterval(t);
            }, 420);
        });
    }

    function finishPreload() {
        if (finished) return;
        finished = true;
        try { localStorage.setItem('ygt_intro', String(Date.now())); } catch (e) {}
        if (preBar) preBar.style.width = '100%';
        setTimeout(function () {
            if (pre) pre.classList.add('done');
            root.classList.remove('is-loading');
            root.classList.add('ready');
            countUp();
            setTimeout(function () { if (pre && pre.parentNode) pre.parentNode.removeChild(pre); }, 1100);
        }, reduceMotion ? 0 : 450);
    }

    function maybeFinish() {
        if (typedDone && pageLoaded) setTimeout(finishPreload, reduceMotion ? 0 : 500);
    }

    function render(i) {
        var t = MSG.slice(0, i);
        preA.textContent = t.slice(0, SPLIT);
        preB.textContent = t.slice(SPLIT);
        if (preBar) preBar.style.width = Math.round((i / MSG.length) * 85) + '%';
    }

    if (pre && !skipIntro && preA && preB) {
        window.addEventListener('load', function () { pageLoaded = true; maybeFinish(); });
        setTimeout(finishPreload, 6000); // safety: never trap the visitor
        if (reduceMotion) {
            render(MSG.length); if (preWave) preWave.classList.add('show');
            typedDone = true; maybeFinish();
        } else {
            var i = 0;
            (function type() {
                render(++i);
                if (i >= MSG.length) {
                    typedDone = true;
                    if (preWave) preWave.classList.add('show');
                    maybeFinish();
                    return;
                }
                var ch = MSG.charAt(i - 1);
                setTimeout(type, (ch === ',' ? 320 : 70) + Math.random() * 70);
            })();
        }
    } else {
        if (pre && pre.parentNode) pre.parentNode.removeChild(pre);
        root.classList.remove('is-loading'); root.classList.add('ready'); countUp();
    }

    /* ----- Typing effect (no library needed) ----- */
    var typedEl = document.getElementById('typed');
    var words = ['websites', 'brands & logos', 'packaging & posters', 'social media content'];
    if (typedEl) {
        if (reduceMotion) {
            typedEl.textContent = words[0];
        } else {
            var w = 0, c = 0, deleting = false;
            (function tick() {
                var word = words[w];
                typedEl.textContent = word.slice(0, c);
                var delay = deleting ? 45 : 85;
                if (!deleting && c === word.length) { deleting = true; delay = 1300; }
                else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
                else { c += deleting ? -1 : 1; }
                setTimeout(tick, delay);
            })();
        }
    }

    /* ----- Mobile menu ----- */
    var menuBtn = document.getElementById('menuBtn');
    var nav = document.getElementById('nav');
    function setMenu(open) {
        nav.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menuBtn.firstElementChild.className = open ? 'bx bx-x' : 'bx bx-menu';
    }
    if (menuBtn && nav) {
        menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
        nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    }

    /* ----- Back to top ----- */
    var toTop = document.getElementById('toTop');
    var bar = document.getElementById('progress');
    function onScroll() {
        if (toTop) toTop.classList.toggle('active', window.pageYOffset > 400);
        if (bar) {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.pageYOffset / max) : 0) + ')';
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ----- Reveal on scroll ----- */
    var revealEls = document.querySelectorAll('.reveal');
    revealEls.forEach(function (el) {
        var p = el.parentElement;
        if (p && /card-grid|gallery|tags/.test(p.className)) {
            el.style.transitionDelay = (Array.prototype.indexOf.call(p.children, el) % 6) * 90 + 'ms';
        }
    });
    if ('IntersectionObserver' in window && !reduceMotion) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12 });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* ----- Active nav link ----- */
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
    if ('IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) {
                    links.forEach(function (a) {
                        a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
                    });
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        // watch every section, so a section without a menu link (Brands) clears the highlight instead of leaving a wrong one
        document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
    }

    /* ----- Design gallery filter ----- */
    var chips = document.querySelectorAll('.filters .chip');
    var tiles = document.querySelectorAll('#gallery .tile');
    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            var f = chip.getAttribute('data-filter');
            chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
            tiles.forEach(function (t) {
                t.classList.toggle('hide', f !== 'all' && t.getAttribute('data-cat') !== f);
            });
        });
    });

    /* ----- Hero glow follows the pointer (mouse only) ----- */
    var hero = document.getElementById('home');
    if (hero && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 60 + 'px');
            hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 60 + 'px');
        });
    }

    /* ----- Live website preview (opens your unpublished sites in a popup) ----- */
    var modal = document.getElementById('demoModal');
    var frame = document.getElementById('demoFrame');
    var demoTitle = document.getElementById('demoTitle');
    var demoOpen = document.getElementById('demoOpen');
    var demoClose = document.getElementById('demoClose');
    var devBtns = document.querySelectorAll('.dev');
    var lastFocus = null, closeTimer = null;

    function setSize(size) {
        frame.style.width = size;
        devBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-size') === size); });
    }
    function openDemo(url, title, trigger) {
        clearTimeout(closeTimer);
        lastFocus = trigger;
        demoTitle.textContent = title || 'Preview';
        demoOpen.href = url;
        frame.classList.remove('loaded');
        setSize('100%');
        frame.onload = function () { if (frame.getAttribute('src') !== 'about:blank') frame.classList.add('loaded'); };
        frame.src = url;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('open'); }); });
        demoClose.focus();
    }
    function closeDemo() {
        if (modal.hidden) return;
        modal.classList.remove('open');
        document.body.classList.remove('modal-open');
        closeTimer = setTimeout(function () {
            modal.hidden = true;
            frame.classList.remove('loaded');
            frame.src = 'about:blank'; // stops audio/video/scripts of the previewed site
        }, reduceMotion ? 0 : 350);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    if (modal && frame) {
        document.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target.closest('[data-demo]') : null;
            if (t) { e.preventDefault(); openDemo(t.getAttribute('data-demo'), t.getAttribute('data-title'), t); }
        });
        demoClose.addEventListener('click', closeDemo);
        modal.addEventListener('click', function (e) { if (e.target === modal) closeDemo(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDemo(); });
        devBtns.forEach(function (b) { b.addEventListener('click', function () { setSize(b.getAttribute('data-size')); }); });
    }

    /* ----- Design lightbox: click a design to see it big ----- */
    var lbTiles = document.querySelectorAll('#gallery .tile, #certs .tile'); // designs and certificates both open in the viewer
    var lb = document.getElementById('lightbox');
    var lbMedia = document.getElementById('lbMedia');
    var lbTitle = document.getElementById('lbTitle');
    var lbMeta = document.getElementById('lbMeta');
    var lbList = [], lbIndex = 0, lbFocus = null, lbTimer = null, touchX = null;

    lbTiles.forEach(function (t) {
        var title = (t.querySelector('strong') || {}).textContent || 'design';
        t.setAttribute('tabindex', '0');
        t.setAttribute('role', 'button');
        t.setAttribute('aria-label', 'View ' + title + ' larger');
        var z = document.createElement('span');
        z.className = 'zoom'; z.setAttribute('aria-hidden', 'true');
        z.innerHTML = "<i class='bx bx-expand-alt'></i>";
        var art = t.querySelector('.tile-art');
        if (art) art.appendChild(z);
    });

    function lbShow(i, dir) {
        lbIndex = (i + lbList.length) % lbList.length;
        var t = lbList[lbIndex];
        var img = t.querySelector('.tile-art img');
        var node;
        if (t.getAttribute('data-video')) {
            node = document.createElement('video');
            node.src = t.getAttribute('data-video');
            node.controls = true; node.autoplay = true; node.loop = true; node.muted = true; node.playsInline = true;
        } else if (img) {
            node = document.createElement('img');
            node.src = t.getAttribute('data-full') || img.currentSrc || img.src;
            node.alt = img.alt || '';
        } else {
            node = document.createElement('div');
            node.className = 'lb-placeholder';
            node.innerHTML = t.querySelector('.tile-art i') ? t.querySelector('.tile-art i').outerHTML : '';
        }
        node.className = (node.className + ' lb-item').trim();
        if (dir) node.style.setProperty('--from', dir > 0 ? '60px' : '-60px');
        lbMedia.innerHTML = '';
        lbMedia.appendChild(node);
        lbTitle.textContent = (t.querySelector('strong') || {}).textContent || '';
        lbMeta.textContent = ((t.querySelector('span') || {}).textContent || '') + '  \u2022  ' + (lbIndex + 1) + ' / ' + lbList.length;
        lb.classList.toggle('single', lbList.length < 2);
    }
    function lbOpen(tile) {
        clearTimeout(lbTimer);
        lbList = Array.prototype.filter.call(lbTiles, function (t) { return t.parentElement === tile.parentElement && !t.classList.contains('hide'); });
        lbFocus = tile;
        lbShow(lbList.indexOf(tile), 0);
        lb.hidden = false;
        document.body.classList.add('modal-open');
        requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add('open'); }); });
        document.getElementById('lbClose').focus();
    }
    function lbClose() {
        if (lb.hidden) return;
        lb.classList.remove('open');
        if (modal && modal.hidden) document.body.classList.remove('modal-open');
        lbTimer = setTimeout(function () { lb.hidden = true; lbMedia.innerHTML = ''; }, reduceMotion ? 0 : 300);
        if (lbFocus && lbFocus.focus) lbFocus.focus();
    }
    if (lb && lbTiles.length) {
        lbTiles.forEach(function (t) {
            t.addEventListener('click', function () { lbOpen(t); });
            t.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(t); }
            });
        });
        document.getElementById('lbClose').addEventListener('click', lbClose);
        document.getElementById('lbPrev').addEventListener('click', function () { lbShow(lbIndex - 1, -1); });
        document.getElementById('lbNext').addEventListener('click', function () { lbShow(lbIndex + 1, 1); });
        lb.addEventListener('click', function (e) {
            if (e.target === lb || e.target === lbMedia || e.target.classList.contains('lb-figure')) lbClose();
        });
        document.addEventListener('keydown', function (e) {
            if (lb.hidden) return;
            if (e.key === 'Escape') lbClose();
            else if (e.key === 'ArrowLeft') lbShow(lbIndex - 1, -1);
            else if (e.key === 'ArrowRight') lbShow(lbIndex + 1, 1);
        });
        lb.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
        lb.addEventListener('touchend', function (e) {
            if (touchX === null) return;
            var dx = e.changedTouches[0].clientX - touchX; touchX = null;
            if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }, { passive: true });
    }

    /* ----- Footer year ----- */
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
})();

/* ----- Brands marquee: endless left-to-right loop ----- */
(function () {
    var m = document.getElementById('marquee');
    if (!m) return;
    var track = m.querySelector('.marquee-track');
    var originals = Array.prototype.slice.call(track.children);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SPEED = 55; // pixels per second. Bigger number = faster

    function add(li) {
        var c = li.cloneNode(true);
        c.setAttribute('data-clone', '');
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
    }
    function build() {
        Array.prototype.slice.call(track.querySelectorAll('[data-clone]')).forEach(function (n) { n.remove(); });
        if (reduce || !originals.length) return;
        var setW = track.offsetWidth;                        // real width of one set of logos (they differ in width)
        if (!setW) return;
        var reps = Math.max(1, Math.ceil(m.offsetWidth / setW));
        for (var r = 1; r < reps; r++) originals.forEach(add);                    // enough sets to fill the screen
        Array.prototype.slice.call(track.children).forEach(add);                  // one more copy = seamless loop
        track.style.animationDuration = (setW * reps / SPEED) + 's';
    }
    build();
    window.addEventListener('load', build);                  // logo sizes are final once images are loaded
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(build, 200); });
})();

document.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('[data-demo]:not(button)')) {
        e.preventDefault();
        openDemo(t.getAttribute('data-demo'), t.getAttribute('data-title'), t);
    }
});