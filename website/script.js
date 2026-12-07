/* FORLINK – home page: the sample inquiry board. Sample data only (nothing is saved or sent). */
(function () {
    'use strict';
    var board = document.getElementById('board');
    if (!board) { return; }

    var STAGES = [
        { id: 'new', name: 'New', color: '#6FA8FF' },
        { id: 'contacted', name: 'Contacted', color: '#FFC24B' },
        { id: 'followup', name: 'Follow-up Needed', color: '#C79BFF' },
        { id: 'converted', name: 'Converted', color: '#5FD3A0' },
        { id: 'notinterested', name: 'Not Interested', color: '#8B9BAD' },
        { id: 'resolved', name: 'Resolved', color: '#45B8FF' }
    ];
    var INITIAL = [
        { id: 1, name: 'Maria S.', note: 'Asked about the promo video', stage: 'new' },
        { id: 2, name: 'Paolo R.', note: 'Sent an inquiry on Facebook', stage: 'new' },
        { id: 3, name: 'Ana C.', note: 'Called back, asked for details', stage: 'contacted' },
        { id: 4, name: 'Luis G.', note: 'Follow-up due tomorrow', stage: 'followup' },
        { id: 5, name: 'Carla M.', note: 'Booked through the clinic', stage: 'converted' },
        { id: 6, name: 'Ben T.', note: 'No response after two tries', stage: 'notinterested' },
        { id: 7, name: 'Joy L.', note: 'Question answered', stage: 'resolved' }
    ];
    // "Move forward" order. Resolved is the end; Not Interested can be reopened.
    var NEXT = { new: 'contacted', contacted: 'followup', followup: 'converted', converted: 'resolved', notinterested: 'new' };
    var leads = INITIAL.map(function (l) { return { id: l.id, name: l.name, note: l.note, stage: l.stage }; });

    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text !== undefined) { n.textContent = text; } return n; }
    function stageName(id) { return STAGES.filter(function (s) { return s.id === id; })[0].name; }

    function render() {
        board.textContent = '';
        STAGES.forEach(function (stage) {
            var items = leads.filter(function (l) { return l.stage === stage.id; });
            var col = el('div', 'b-col'), head = el('div', 'b-head'), dot = el('span', 'dot');
            dot.style.setProperty('--c', stage.color);
            head.appendChild(dot); head.appendChild(el('span', 'name', stage.name)); head.appendChild(el('span', 'count', String(items.length)));
            col.appendChild(head);
            if (!items.length) { col.appendChild(el('p', 'b-empty', 'No inquiries here yet')); }
            items.forEach(function (lead) {
                var card = el('div', 'b-card'); card.appendChild(el('strong', '', lead.name)); card.appendChild(el('span', '', lead.note));
                var next = NEXT[lead.stage];
                if (next) {
                    var reopen = lead.stage === 'notinterested';
                    var btn = el('button', reopen ? 'ghost' : '', reopen ? 'Reopen' : 'Move to ' + stageName(next));
                    btn.type = 'button';
                    btn.setAttribute('aria-label', (reopen ? 'Reopen ' : 'Move ') + lead.name + ' to ' + stageName(next));
                    btn.addEventListener('click', function () { lead.stage = next; render(); });
                    card.appendChild(btn);
                }
                col.appendChild(card);
            });
            board.appendChild(col);
        });
    }

    var reset = document.getElementById('boardReset');
    if (reset) { reset.addEventListener('click', function () { leads = INITIAL.map(function (l) { return { id: l.id, name: l.name, note: l.note, stage: l.stage }; }); render(); }); }
    render();
})();

(function () {
    'use strict';
    var toggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');
    if (toggle && navLinks) {
        toggle.addEventListener('click', function () {
            var open = navLinks.classList.toggle('open');
            toggle.setAttribute('aria-expanded', String(open));
        });
        navLinks.addEventListener('click', function (e) {
            if (e.target.closest('a')) {
                navLinks.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });

        var sectionLinks = ['features', 'how'].map(function (id) {
            return {
                section: document.getElementById(id),
                link: navLinks.querySelector('a[href="#' + id + '"]')
            };
        }).filter(function (s) { return s.section && s.link; });

        if ('IntersectionObserver' in window && sectionLinks.length) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    sectionLinks.forEach(function (item) {
                        if (item.section === entry.target) {
                            item.link.classList.toggle('active', entry.isIntersecting);
                        }
                    });
                });
            }, { rootMargin: '-40% 0px -50% 0px' });
            sectionLinks.forEach(function (s) { io.observe(s.section); });
        }
    }

    var yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }
})();