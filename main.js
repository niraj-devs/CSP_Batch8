
const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];

const esc = t => String(t).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const getUser = () => JSON.parse(sessionStorage.getItem('yd_user') || 'null');

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DROP = '<svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M11 1S2 11 2 17a9 9 0 0018 0C20 11 11 1 11 1z" fill="currentColor"/></svg>';

// Donor names and availability are fictional illustrations, not real donor records.

const DONORS = [
    ['Aadhya Reddy', 'O+', 'Chittoor', 1],
    ['Karthik Kumar', 'A+', 'Palamaner', 1],
    ['Sowmya Nair', 'B+', 'Chittoor', 0],
    ['Arjun Varma', 'AB-', 'Punganur', 1],
    ['Nandini Rao', 'O-', 'Palamaner', 1],
    ['Vijay Kumar', 'B-', 'Chittoor', 0],
    ['Meera Iyer', 'A-', 'Punganur', 1],
    ['Rohit Naidu', 'AB+', 'Palamaner', 0]
];

const BANKS = [
    {
        name: 'Indian Red Cross Society Blood Centre',
        locality: 'Chittoor',
        address: 'District Government Headquarters Hospital Campus, Chittoor, Andhra Pradesh 517001',
        phones: ['9347162489', '08562-272829'],
        source: 'https://www.indianredcross.org/ircs/ircsbloodbanks/'
    },
    {
        name: 'Government District Headquarters Hospital Blood Bank',
        locality: 'Chittoor',
        address: 'Government Hospital Campus, Chittoor, Andhra Pradesh 517001',
        phones: [],
        source: 'https://eraktkosh.mohfw.gov.in/'
    }
];

const TEAM = ['Manish Kumar', 'Niraj Kumar Rana', 'Rajesh Pandit', 'Pryanshu Raj', 'Rajnish Kumar'];

function renderChrome() {
    const cur = location.pathname.split('/').pop() || 'index.html',
        u = getUser();

    const links = [
        ['index', 'Home'],
        ['find-donors', 'Find Donors'],
        ['blood-banks', 'Blood Banks'],
        ...(u ? [['circle', 'My Blood Circle']] : []),
        ...(u ? [['profile', 'My Profile']] : []),
        ['about', 'About Us']
    ]
        .map(([f, t]) => `<a href="${f}.html"${cur == f + '.html' ? ' aria-current="page"' : ''}>${t}</a>`)
        .join('');

    $('#hdr').innerHTML = `
        <div class="wrap bar">
            <span class="project-tag"><span>CSP Project</span><span aria-hidden="true">·</span><span>Batch 8</span></span>
            <a class="brand" href="index.html">${DROP}YourDrop</a>
            <button id="burger" aria-label="Open menu" aria-expanded="false">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
            <nav id="nav" aria-label="Main">
                ${links}
                <span class="auth">
                    ${u
            ? `<span>Hi, ${esc(u.name.split(' ')[0])}</span>
               <button class="btn ghost sm" id="logout">Logout</button>`
            : `<a href="login.html">Login</a>
               <a class="btn sm" href="register.html">Join the Community</a>`
        }
                </span>
            </nav>
        </div>`;

    $('#ftr').innerHTML = `
        <div class="wrap">
            <div class="grid">
                <div>
                    <div class="brand">${DROP}YourDrop</div>
                    <p><b>Every Drop Brings Hope.</b></p>
                    <p>Helping communities stay informed, connected, and prepared through blood group awareness and voluntary donor connections.</p>
                </div>
                <div>
                    <h3>Quick Links</h3>
                    <a href="index.html">Home</a>
                    <a href="find-donors.html">Find Donors</a>
                    <a href="blood-banks.html">Blood Banks</a>
                    <a href="about.html">About Us</a>
                </div>
                <div>
                    <h3>Our Team</h3>
                    ${TEAM.map(name => `<span class="team-name">${esc(name)}</span>`).join('')}
                </div>
                <div>
                    <h3>Important Information</h3>
                    <a href="about.html#privacy">Privacy</a>
                    <a href="about.html#privacy">Terms of Use</a>
                    <a href="about.html#privacy">Medical Disclaimer</a>
                </div>
            </div>
            <div class="copy">
                © 2026 YourDrop | CSP Project — Batch 8.<br>
                A community awareness initiative in Chittoor, Andhra Pradesh.
            </div>
        </div>`;

    $('#burger').onclick = () => {
        const o = $('#nav').classList.toggle('open');
        $('#burger').setAttribute('aria-expanded', o);
        $('#burger').setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };

    const lo = $('#logout');

    if (lo) lo.onclick = () => {
        sessionStorage.removeItem('yd_user');
        location.href = 'index.html';
    };
}

function renderGroups() {
    $('#groups').innerHTML = GROUPS.map(g => `
        <div class="card tile">
            <b>${g}</b>
            <p class="note">${g.slice(0, -1)} type, Rh ${g.slice(-1) == '+' ? 'positive' : 'negative'}.</p>
        </div>`).join('');
}

function fillSelect(sel, any = true) {
    sel.innerHTML = (any ? '<option value="">Any</option>' : '') +
        GROUPS.map(g => `<option>${g}</option>`).join('');
}

function showMsg(sel, t, bad) {
    const e = $(sel);
    e.className = 'msg' + (bad ? ' bad' : '');
    e.textContent = t;
}

function renderDonors() {
    const g = $('#fg').value,
        c = $('#fc').value.trim().toLowerCase(),
        a = $('#fa').value;

    const r = DONORS.filter(d =>
        (!g || d[1] == g) &&
        (!c || d[2].toLowerCase().includes(c)) &&
        (!a || (a == 'yes') == !!d[3])
    );

    $('#res').innerHTML = r.length
        ? r.map(d => `
            <div class="card">
                <h3>${d[0]} <span class="tag">${d[1]}</span></h3>
                <p>${d[2]}</p>
                <span class="tag ${d[3] ? 'ok' : ''}">
                    ${d[3] ? 'Available for contact requests' : 'Not available now'}
                </span>
                <p style="margin-top:12px">
                    <button class="btn ghost sm" data-n="${d[0]}" ${d[3] ? '' : 'disabled'}>Request contact</button>
                </p>
            </div>`).join('')
        : '<div class="card">We couldn\'t find a matching listing. Try another blood group or locality, or contact a nearby blood bank.</div>';

    $$('#res button[data-n]').forEach(b => b.onclick = () =>
        showMsg('#donorMsg', 'These directory profiles are illustrative. No request was sent or contact details shared.')
    );
}

function renderBanks() {
    const n = $('#bn').value.trim().toLowerCase(),
        c = $('#bc').value.trim().toLowerCase();

    const r = BANKS.filter(b =>
        b.name.toLowerCase().includes(n) &&
        b.locality.toLowerCase().includes(c)
    );

    $('#res').innerHTML = r.length
        ? r.map(b => `
            <div class="card">
                <h3>${esc(b.name)}</h3>
                <p>${esc(b.address)}</p>
                <p class="note">${b.phones.length ? b.phones.map(phone => `<a href="tel:${phone.replace(/[^+\d]/g, '')}">${esc(phone)}</a>`).join(' · ') : 'Call the hospital directly to confirm current services and availability.'}</p>
                <p><a class="source-link" href="${b.source}" target="_blank" rel="noopener">Source and latest details</a></p>
                <a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.name + ' ' + b.locality + ' Andhra Pradesh')}">View directions</a>
            </div>`).join('')
        : '<div class="card">No listed centres match. Check e-RaktKosh for current registered blood centres, or search by locality.</div>';
}

// ---- My Blood Circle (in-memory, resets on reload) ----

let circle = [
    { id: 1, name: 'Akhila Reddy', rel: 'Sister', bg: 'O+', note: '' },
    { id: 2, name: 'Karthik Kumar', rel: 'Friend', bg: 'B+', note: '' }
];

let nextId = 3;

function renderCircle() {
    const q = $('#cq').value.toLowerCase(),
        g = $('#cg').value;

    const r = circle.filter(p =>
        (!g || p.bg == g) &&
        (p.name + p.rel + p.note).toLowerCase().includes(q)
    );

    $('#rows').innerHTML = r.length
        ? r.map(p => `
            <tr>
                <td data-l="Name">${esc(p.name)}</td>
                <td data-l="Relationship">${esc(p.rel)}</td>
                <td data-l="Group"><span class="tag">${p.bg}</span></td>
                <td data-l="Notes">${esc(p.note)}</td>
                <td>
                    <button class="btn ghost sm" data-e="${p.id}">Edit</button>
                    <button class="btn ghost sm" data-d="${p.id}">Delete</button>
                </td>
            </tr>`).join('')
        : '<tr><td>No records found.</td></tr>';

    $$('[data-e]').forEach(b => b.onclick = () => editPerson(+b.dataset.e));

    $$('[data-d]').forEach(b => b.onclick = () => {
        circle = circle.filter(p => p.id != b.dataset.d);
        renderCircle();
    });
}

function editPerson(id) {
    const p = circle.find(x => x.id == id),
        f = $('#pf');

    f.pid.value = id;
    f.pname.value = p.name;
    f.rel.value = p.rel;
    f.bg.value = p.bg;
    f.note.value = p.note;
    f.pname.focus();
}

function initCircle() {
    if (!getUser()) {
        $('#app').innerHTML = `
            <div class="card center">
                <p>Please log in (demo) to use My Blood Circle.</p>
                <a class="btn" href="login.html">Login</a>
            </div>`;
        return;
    }

    fillSelect($('#cg'));
    fillSelect($('#pf').bg, false);

    $('#cq').oninput = $('#cg').onchange = renderCircle;

    $('#pf').onsubmit = e => {
        e.preventDefault();

        const f = e.target,
            v = {
                name: f.pname.value.trim(),
                rel: f.rel.value.trim(),
                bg: f.bg.value,
                note: f.note.value.trim()
            };

        if (!v.name || !v.rel)
            return showMsg('#cMsg', 'Name and relationship are required.', 1);

        if (f.pid.value)
            Object.assign(circle.find(p => p.id == f.pid.value), v);
        else
            circle.push({ id: nextId++, ...v });

        f.reset();
        f.pid.value = '';
        showMsg('#cMsg', 'Saved for this browser session.');
        renderCircle();
    };

    renderCircle();
}

function renderProfile() {
    const user = getUser();
    if (!user) {
        $('#profileApp').innerHTML = '<div class="card"><p>Sign in to view your profile.</p><a class="btn" href="login.html">Continue to sign in</a></div>';
        return;
    }

    const contact = user.phone
        ? `<dt>Phone</dt><dd>${esc(user.phone)}</dd>`
        : user.email
            ? `<dt>Email</dt><dd>${esc(user.email)}</dd>`
            : '<dt>Contact</dt><dd>Not added</dd>';
    const donations = Math.max(0, Number(user.donations) || 0);

    $('#profileApp').innerHTML = `
        <div class="profile-grid">
            <section class="card profile-card">
                <p class="eyebrow">YOUR COMMUNITY PROFILE</p>
                <h2>${esc(user.name || 'YourDrop member')}</h2>
                <dl class="profile-details">
                    ${contact}
                    <dt>Location</dt><dd>${esc(user.city || 'Not added')}</dd>
                </dl>
            </section>
            <section class="card stat-card">
                <p class="eyebrow">YOUR DONOR JOURNEY</p>
                <p class="stat-number">${donations}</p>
                <h3>Donations you’ve recorded</h3>
                <p class="note">Your entries are not a verified donation history.</p>
                <button class="btn ghost sm" id="recordDonation" type="button">Record a donation</button>
                <p class="note" id="profileMsg" role="status"></p>
            </section>
        </div>
        <p class="note profile-note">Profile details last only for this browser session. Sign-in codes and donation entries are not verified records.</p>`;

    $('#recordDonation').onclick = () => {
        user.donations = donations + 1;
        sessionStorage.setItem('yd_user', JSON.stringify(user));
        renderProfile();
        $('#profileMsg').textContent = 'Donation entry added for this browser session.';
    };
}

document.addEventListener('DOMContentLoaded', () => {
    renderChrome();

    const p = document.body.dataset.page;

    if (p == 'home') renderGroups();

    if (p == 'donors') {
        fillSelect($('#fg'));
        $('#sf').onsubmit = e => {
            e.preventDefault();
            renderDonors();
        };
        renderDonors();
    }

    if (p == 'banks') {
        $('#sf').onsubmit = e => {
            e.preventDefault();
            renderBanks();
        };
        renderBanks();
    }

    if (p == 'circle') initCircle();

    if (p == 'profile') renderProfile();
});
