const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const state = {
	token: localStorage.getItem('tickethub_token') || '',
	user: null,
	events: [],
	reservations: [],
};

const demo = {
	admin: ['admin', 'Admin12345'],
	organizer: ['organizer', 'Organizer12345'],
	customer: ['customer', 'Customer12345'],
};

function toast(msg, error = false) {
	const t = $('#toast');
	t.textContent = msg;
	t.classList.remove('hidden', 'error');

	if (error) {
		t.classList.add('error');
	}

	setTimeout(() => t.classList.add('hidden'), 4200);
}

async function api(path, { method = 'GET', body, auth = true } = {}) {
	const headers = {
		'Content-Type': 'application/json',
		'ngrok-skip-browser-warning': 'true',
	};

	if (auth && state.token) {
		headers.Authorization = 'Bearer ' + state.token;
	}

	const res = await fetch(path, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body),
	});

	const raw = await res.text();
	let data = null;

	try {
		data = raw ? JSON.parse(raw) : null;
	} catch {}

	if (!res.ok) {
		if (res.status === 401 && auth) {
			logout(false);
		}

		throw new Error(
			data?.message || data?.detail || `HTTP ${res.status}`
		);
	}

	return data;
}

function setAuthTab(tab) {
	$$('[data-auth]').forEach((b) =>
		b.classList.toggle('active', b.dataset.auth === tab)
	);

	$('#loginForm').classList.toggle('hidden', tab !== 'login');
	$('#registerForm').classList.toggle('hidden', tab !== 'register');
}

$$('[data-auth]').forEach(
	(b) => (b.onclick = () => setAuthTab(b.dataset.auth))
);

$$('[data-demo]').forEach(
	(b) =>
		(b.onclick = () => {
			const [u, p] = demo[b.dataset.demo];

			$('#loginForm [name=username]').value = u;
			$('#loginForm [name=password]').value = p;

			setAuthTab('login');
		})
);

$('#loginForm').onsubmit = async (e) => {
	e.preventDefault();

	const f = new FormData(e.target);

	try {
		const d = await api('/api/auth/login', {
			method: 'POST',
			body: Object.fromEntries(f),
			auth: false,
		});

		state.token = d.token;
		localStorage.setItem('tickethub_token', state.token);

		await boot();
	} catch (err) {
		toast(err.message, true);
	}
};

$('#registerForm').onsubmit = async (e) => {
	e.preventDefault();

	const f = new FormData(e.target);

	try {
		const d = await api('/api/auth/register', {
			method: 'POST',
			body: Object.fromEntries(f),
			auth: false,
		});

		state.token = d.token;
		localStorage.setItem('tickethub_token', state.token);

		await boot();
	} catch (err) {
		toast(err.message, true);
	}
};

function logout(show = true) {
	state.token = '';
	state.user = null;

	localStorage.removeItem('tickethub_token');

	$('#appView').classList.add('hidden');
	$('#authView').classList.remove('hidden');
	$('#session').innerHTML = '';

	if (show) {
		toast('Logged out');
	}
}

async function boot() {
	if (!state.token) return;

	try {
		state.user = await api('/api/auth/me');

		$('#authView').classList.add('hidden');
		$('#appView').classList.remove('hidden');

		$('#session').innerHTML =
			`${esc(state.user.fullName || state.user.username)} · ${state.user.role} <button id="logout" class="secondary smallbtn">Logout</button>`;

		$('#logout').onclick = () => logout();

		const staff = ['ADMIN', 'ORGANIZER'].includes(state.user.role);

		$$('.staff-only').forEach((x) =>
			x.classList.toggle('hidden', !staff)
		);

		$$('.admin-only').forEach((x) =>
			x.classList.toggle('hidden', state.user.role !== 'ADMIN')
		);

		await loadEvents();
		showView('events');
	} catch (e) {
		logout(false);
		toast('Please log in again: ' + e.message, true);
	}
}

function esc(v) {
	return String(v ?? '').replace(
		/[&<>"']/g,
		(c) =>
			({
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;',
			})[c]
	);
}

function showView(v) {
	$$('.view').forEach((x) => x.classList.add('hidden'));

	$('#' + v + 'View').classList.remove('hidden');

	$$('.navbtn').forEach((b) =>
		b.classList.toggle('active', b.dataset.view === v)
	);

	if (v === 'reservations') loadReservations();
	if (v === 'admin') loadAdmin();
	if (v === 'jwt') $('#jwtToken').value = state.token;
}

$$('.navbtn').forEach(
	(b) => (b.onclick = () => showView(b.dataset.view))
);

async function loadEvents() {
	try {
		const q = $('#search').value.trim();

		state.events = await api(
			'/api/events' + (q ? '?keyword=' + encodeURIComponent(q) : '')
		);

		renderEvents();
	} catch (e) {
		toast(e.message, true);
	}
}

$('#searchBtn').onclick = loadEvents;

$('#search').onkeydown = (e) => {
	if (e.key === 'Enter') loadEvents();
};

function renderEvents() {
	const role = state.user.role;

	$('#eventsGrid').innerHTML = state.events.length
		? state.events
				.map((ev) => {
					const own = ev.organizerId === state.user.username;

					const canEdit =
						role === 'ADMIN' ||
						(role === 'ORGANIZER' && own);

					return `<article class="event-card">
						<span class="badge">
							${ev.availableSeats > 0 ? ev.availableSeats + ' available' : 'Sold out'}
						</span>

						<h3>${esc(ev.name)}</h3>

						<p>📍 ${esc(ev.venue)}</p>

						<p>🗓 ${ev.eventDate ? new Date(ev.eventDate).toLocaleString() : ''}</p>

						<p>🎟 ${ev.totalSeats - ev.availableSeats} / ${ev.totalSeats} booked</p>

						<div class="event-foot">
							<span class="price">Rs. ${Number(ev.ticketPrice).toFixed(2)}</span>

							${role === 'CUSTOMER' ? `<button class="primary smallbtn" data-book="${ev.id}" ${ev.availableSeats < 1 ? 'disabled' : ''}>Book</button>` : ''}

							${canEdit ? `<button class="secondary smallbtn" data-edit="${ev.id}">Edit</button>` : ''}

							${role === 'ADMIN' ? `<button class="danger smallbtn" data-delete-event="${ev.id}">Delete</button>` : ''}
						</div>
					</article>`;
				})
				.join('')
		: '<div class="empty">No events found.</div>';

	$$('[data-book]').forEach(
		(b) => (b.onclick = () => book(b.dataset.book))
	);

	$$('[data-edit]').forEach(
		(b) => (b.onclick = () => editEvent(b.dataset.edit))
	);

	$$('[data-delete-event]').forEach(
		(b) => (b.onclick = () => deleteEvent(b.dataset.deleteEvent))
	);
}

$('#newEvent').onclick = () => openEventForm();

$('#cancelEventForm').onclick = () =>
	$('#eventFormWrap').classList.add('hidden');

function openEventForm(ev = null) {
	const f = $('#eventForm');

	f.reset();
	f.elements.id.value = ev?.id || '';

	$('#eventFormTitle').textContent = ev ? 'Edit event' : 'Create event';

	if (ev) {
		f.elements.name.value = ev.name;
		f.elements.venue.value = ev.venue;
		f.elements.eventDate.value = ev.eventDate?.slice(0, 16) || '';
		f.elements.totalSeats.value = ev.totalSeats;
		f.elements.ticketPrice.value = ev.ticketPrice;
	}

	$('#eventFormWrap').classList.remove('hidden');

	$('#eventFormWrap').scrollIntoView({ behavior: 'smooth' });
}

function editEvent(id) {
	openEventForm(state.events.find((e) => e.id === id));
}

$('#eventForm').onsubmit = async (e) => {
	e.preventDefault();

	const f = e.target;
	const id = f.elements.id.value;

	const body = {
		name: f.elements.name.value,
		venue: f.elements.venue.value,
		description: 'TicketHub event',
		eventDate: f.elements.eventDate.value,
		totalSeats: Number(f.elements.totalSeats.value),
		ticketPrice: Number(f.elements.ticketPrice.value),
	};

	try {
		await api('/api/events' + (id ? '/' + id : ''), {
			method: id ? 'PUT' : 'POST',
			body,
		});

		$('#eventFormWrap').classList.add('hidden');

		toast(id ? 'Event updated' : 'Event created');

		await loadEvents();
	} catch (err) {
		toast(err.message, true);
	}
};

async function deleteEvent(id) {
	if (!confirm('Delete this event?')) return;

	try {
		await api('/api/events/' + id, { method: 'DELETE' });

		toast('Event deleted');

		await loadEvents();
	} catch (e) {
		toast(e.message, true);
	}
}

// BOOKING
// No fixed 10-seat limit. Backend checks available seats.

async function book(eventId) {
	const seats = Number(prompt('How many seats?'));

	if (!Number.isInteger(seats) || seats < 1) {
		toast('Please enter a valid number of seats', true);
		return;
	}

	try {
		await api('/api/reservations', {
			method: 'POST',
			body: { eventId, seats },
		});

		toast('Reservation confirmed');

		await loadEvents();
	} catch (e) {
		toast(e.message, true);
	}
}

async function loadReservations() {
	try {
		state.reservations = await api(
			state.user.role === 'CUSTOMER'
				? '/api/reservations/my'
				: '/api/reservations'
		);

		renderReservations();
	} catch (e) {
		toast(e.message, true);
	}
}

function renderReservations() {
	const rows = state.reservations;

	$('#reservationsList').innerHTML = rows.length
		? rows
				.map((r) => {
					const ev = state.events.find((x) => x.id === r.eventId);

					const customer = state.user.role === 'CUSTOMER';
					const active = r.status === 'CONFIRMED';

					return `<div class="reservation-row">
						<div>
							<b>${esc(r.code)}</b>

							<div class="muted">
								${esc(ev?.name || r.eventId)} · ${r.seats} seat(s) · Rs. ${Number(r.amount).toFixed(2)}
							</div>

							<small class="muted">
								${r.status} · ${r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}
							</small>
						</div>

						<div class="actions">
							${customer && active ? `<button class="secondary smallbtn" data-update-res="${r.id}">Change seats</button>` : ''}

							${(customer || state.user.role === 'ADMIN') && active ? `<button class="danger smallbtn" data-cancel-res="${r.id}">Cancel</button>` : ''}
						</div>
					</div>`;
				})
				.join('')
		: '<div class="empty">No reservations yet.</div>';

	$$('[data-update-res]').forEach(
		(b) => (b.onclick = () => updateReservation(b.dataset.updateRes))
	);

	$$('[data-cancel-res]').forEach(
		(b) => (b.onclick = () => cancelReservation(b.dataset.cancelRes))
	);
}

async function updateReservation(id) {
	const seats = Number(prompt('New number of seats (1–10):'));

	if (!Number.isInteger(seats) || seats < 1 || seats > 10) return;

	try {
		await api('/api/reservations/' + id, {
			method: 'PUT',
			body: { seats },
		});

		toast('Reservation updated');

		await loadReservations();
		await loadEvents();
	} catch (e) {
		toast(e.message, true);
	}
}

async function cancelReservation(id) {
	if (!confirm('Cancel this reservation?')) return;

	try {
		await api('/api/reservations/' + id, { method: 'DELETE' });

		toast('Reservation cancelled; seats released');

		await loadReservations();
		await loadEvents();
	} catch (e) {
		toast(e.message, true);
	}
}

$('#refreshReservations').onclick = loadReservations;

// ADMIN DASHBOARD - CORRECTED

async function loadAdmin() {
	try {
		const [stats, users] = await Promise.all([
			api('/api/admin/stats'),
			api('/api/admin/users'),
		]);

		$('#stats').innerHTML = [
			['Users', stats.totalUsers],
			['Events', stats.totalEvents],
			['Tickets sold', stats.ticketsSold],
			['Revenue', 'Rs. ' + Number(stats.revenue).toFixed(2)],
		]
			.map(
				([a, b]) =>
					`<div class="stat"><b>${esc(b)}</b><span>${a}</span></div>`
			)
			.join('');

		$('#usersList').innerHTML = users
			.map(
				(u) =>
					`<div class="user-row">
						<div>
							<b>${esc(u.fullName)}</b>
							<div class="muted">${esc(u.username)} · ${u.role}</div>
						</div>

						<div class="actions">
							<button class="secondary smallbtn" data-user-edit="${u.id}">Edit</button>
							<button class="danger smallbtn" data-user-delete="${u.id}">Delete</button>
						</div>
					</div>`
			)
			.join('');

		$$('[data-user-edit]').forEach(
			(b) =>
				(b.onclick = () => editUser(b.dataset.userEdit, users))
		);

		$$('[data-user-delete]').forEach(
			(b) =>
				(b.onclick = () => deleteUser(b.dataset.userDelete))
		);
	} catch (e) {
		toast(e.message, true);
	}
}

function editUser(id, users) {
	const u = users.find((x) => x.id === id);

	const fullName = prompt('Full name:', u.fullName);

	if (fullName === null) return;

	const role = prompt(
		'Role (ADMIN, ORGANIZER, CUSTOMER):',
		u.role
	);

	if (role === null) return;

	const password = prompt(
		'New password (leave blank to keep current):',
		''
	);

	api('/api/admin/users/' + id, {
		method: 'PUT',
		body: {
			fullName,
			role: role.toUpperCase(),
			...(password ? { password } : {}),
		},
	})
		.then(() => {
			toast('User updated');
			loadAdmin();
		})
		.catch((e) => toast(e.message, true));
}

async function deleteUser(id) {
	if (!confirm('Delete this user?')) return;

	try {
		await api('/api/admin/users/' + id, { method: 'DELETE' });

		toast('User deleted');

		await loadAdmin();
	} catch (e) {
		toast(e.message, true);
	}
}

$('#refreshAdmin').onclick = loadAdmin;

$('#decodeJwt').onclick = () => {
	try {
		const p = state.token
			.split('.')[1]
			.replace(/-/g, '+')
			.replace(/_/g, '/');

		$('#jwtOutput').textContent = JSON.stringify(
			JSON.parse(atob(p)),
			null,
			2
		);
	} catch (e) {
		$('#jwtOutput').textContent =
			'Unable to decode token: ' + e.message;
	}
};

$('#tamperJwt').onclick = async () => {
	const parts = state.token.split('.');

	if (parts.length !== 3) return;

	parts[2] =
		(parts[2][0] === 'a' ? 'b' : 'a') + parts[2].slice(1);

	try {
		const res = await fetch('/api/auth/me', {
			headers: {
				Authorization: 'Bearer ' + parts.join('.'),
			},
		});

		$('#jwtOutput').textContent = res.ok
			? 'Unexpected: tampered token accepted.'
			: `Server rejected modified token: HTTP ${res.status} (expected HTTP 401)`;
	} catch (e) {
		$('#jwtOutput').textContent =
			'Request failed: ' + e.message;
	}
};

if (state.token) {
	boot();
}