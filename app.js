/**
 * SessionHub - Main Application Script
 * Handles auth, mentors, booking, dashboard, admin
 */

// LocalStorage keys
const STORAGE_KEYS = {
  user: 'sessionhub_user',
  bookings: 'sessionhub_bookings',
};

// Time slots for booking
const TIME_SLOTS = [
  '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM',
];

// Fake bookings for dashboard (3 items)
const DEFAULT_BOOKINGS = [
  { id: 1, student: 'John Doe', mentor: 'Sarah Chen', date: '2025-02-15', time: '10:00 AM', topic: 'Java Spring Boot basics', status: 'approved' },
  { id: 2, student: 'Jane Smith', mentor: 'Mike Johnson', date: '2025-02-18', time: '03:00 PM', topic: 'Graph algorithms', status: 'pending' },
  { id: 3, student: 'Alex Brown', mentor: 'Emily Davis', date: '2025-02-20', time: '11:00 AM', topic: 'Resume review', status: 'approved' },
];

// Mentors data
const MENTORS = [
  { name: 'Sarah Chen', expertise: 'java', bio: 'Senior Java Developer, 10+ years', img: '' },
  { name: 'Mike Johnson', expertise: 'dsa', bio: 'Ex-Google, DSA Specialist', img: '' },
  { name: 'Emily Davis', expertise: 'career', bio: 'Career Coach & Interview Prep', img: '' },
  { name: 'Alex Kumar', expertise: 'java', bio: 'Backend Architect, Spring Expert', img: '' },
  { name: 'Priya Singh', expertise: 'dsa', bio: 'Competitive Programming Coach', img: '' },
  { name: 'James Wilson', expertise: 'career', bio: 'Tech Lead & Career Advisor', img: '' },
];

// ============ UTILITIES ============
function getBookings() {
  const stored = localStorage.getItem(STORAGE_KEYS.bookings);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [...DEFAULT_BOOKINGS];
    }
  }
  return [...DEFAULT_BOOKINGS];
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ============ INDEX (LOGIN/REGISTER) ============
function initAuthForms() {
  const loginForm = document.getElementById('loginFormEl');
  const registerForm = document.getElementById('registerFormEl');

  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(loginForm)) return;
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ email, role: 'student' }));
      alert('Login successful!');
      window.location.href = 'dashboard.html';
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(registerForm)) return;
      const pwd = document.getElementById('registerPassword').value;
      const confirmPwd = document.getElementById('registerConfirmPassword').value;
      if (pwd !== confirmPwd) {
        document.getElementById('registerConfirmPassword').classList.add('is-invalid');
        return;
      }
      const name = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify({ name, email, role: 'student' }));
      alert('Account created successfully!');
      window.location.href = 'dashboard.html';
    });
  }
}

function validateForm(form) {
  form.classList.add('was-validated');
  return form.checkValidity();
}

// ============ MENTORS PAGE ============
function initMentorsPage() {
  renderMentors('all');
  const filter = document.getElementById('mentorFilter');
  if (filter) {
    filter.addEventListener('change', function () {
      renderMentors(this.value);
    });
  }
}

function renderMentors(filter) {
  const grid = document.getElementById('mentorsGrid');
  if (!grid) return;

  const filtered = filter === 'all'
    ? MENTORS
    : MENTORS.filter((m) => m.expertise === filter);

  const expertiseLabel = { java: 'Java', dsa: 'DSA', career: 'Career' };
  const badgeClass = { java: 'badge-java', dsa: 'badge-dsa', career: 'badge-career' };

  grid.innerHTML = filtered
    .map(
      (m) => `
    <div class="col-md-6 col-lg-4">
      <div class="card mentor-card">
        <div class="card-img-top" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); height: 160px;"></div>
        <div class="card-body position-relative">
          <div class="mentor-avatar d-inline-block" style="background: linear-gradient(135deg, #a78bfa, #6366f1); width: 60px; height: 60px; border-radius: 50%;"></div>
          <span class="mentor-badge ${badgeClass[m.expertise]} ms-2">${expertiseLabel[m.expertise]}</span>
          <h5 class="card-title mt-3 mb-1">${m.name}</h5>
          <p class="card-text text-muted small">${m.bio}</p>
          <a href="book.html?mentor=${encodeURIComponent(m.name)}" class="btn btn-primary btn-sm">Book Session</a>
        </div>
      </div>
    </div>
  `
    )
    .join('');
}

// ============ BOOKING PAGE ============
function initBookingPage() {
  // Pre-select mentor from URL
  const params = new URLSearchParams(window.location.search);
  const mentorParam = params.get('mentor');
  if (mentorParam) {
    const select = document.getElementById('bookingMentor');
    if (select) select.value = mentorParam;
  }

  renderTimeSlots();
  const dateInput = document.getElementById('bookingDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  const form = document.getElementById('bookingForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateBookingForm()) return;

      const mentor = document.getElementById('bookingMentor').value;
      const date = document.getElementById('bookingDate').value;
      const timeSlot = document.querySelector('.time-slot.selected');
      const notes = document.getElementById('bookingNotes').value;

      if (!timeSlot) {
        const errEl = document.getElementById('timeSlotError');
        if (errEl) errEl.classList.remove('d-none');
        return;
      }

      const time = timeSlot.dataset.time;
      const bookings = getBookings();
      const newBooking = {
        id: Date.now(),
        student: 'Current User',
        mentor,
        date,
        time,
        topic: notes || '-',
        status: 'pending',
      };
      bookings.unshift(newBooking);
      saveBookings(bookings);

      showConfirmModal(mentor, date, time);
    });
  }
}

function renderTimeSlots() {
  const container = document.getElementById('timeSlots');
  if (!container) return;
  container.innerHTML = TIME_SLOTS.map(
    (t) =>
      `<div class="col-6 col-md-4 col-lg-3">
        <div class="time-slot" data-time="${t}">${t}</div>
      </div>`
  ).join('');

  container.querySelectorAll('.time-slot').forEach((el) => {
    el.addEventListener('click', function () {
      container.querySelectorAll('.time-slot').forEach((s) => s.classList.remove('selected'));
      this.classList.add('selected');
      const errEl = document.getElementById('timeSlotError');
      if (errEl) errEl.classList.add('d-none');
    });
  });
}

function validateBookingForm() {
  const form = document.getElementById('bookingForm');
  form.classList.add('was-validated');
  const mentor = document.getElementById('bookingMentor').value;
  const date = document.getElementById('bookingDate').value;
  const timeSlot = document.querySelector('.time-slot.selected');
  return mentor && date && timeSlot;
}

function showConfirmModal(mentor, date, time) {
  document.getElementById('confirmMentor').textContent = mentor;
  document.getElementById('confirmDate').textContent = formatDate(date);
  document.getElementById('confirmTime').textContent = time;
  const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
  modal.show();
}

// ============ DASHBOARD PAGE ============
function initDashboardPage() {
  const tbody = document.getElementById('dashboardTable');
  if (!tbody) return;

  const bookings = getBookings();

  tbody.innerHTML = bookings
    .map(
      (b) => `
    <tr>
      <td>${b.mentor}</td>
      <td>${formatDate(b.date)}</td>
      <td>${b.time}</td>
      <td>${b.topic || '-'}</td>
      <td><span class="status-badge status-${b.status}">${b.status}</span></td>
    </tr>
  `
    )
    .join('');
}

// ============ ADMIN PAGE ============
function initAdminPage() {
  const tbody = document.getElementById('adminTable');
  if (!tbody) return;

  const bookings = getBookings();

  tbody.innerHTML = bookings
    .map(
      (b) => `
    <tr data-id="${b.id}">
      <td>${b.id}</td>
      <td>${b.student || 'Student'}</td>
      <td>${b.mentor}</td>
      <td>${formatDate(b.date)}</td>
      <td>${b.time}</td>
      <td><span class="status-badge status-${b.status}">${b.status}</span></td>
      <td>
        ${b.status === 'pending'
          ? `<button class="btn btn-sm btn-approve me-1" onclick="adminApprove(${b.id})">Approve</button>
             <button class="btn btn-sm btn-reject" onclick="adminReject(${b.id})">Reject</button>`
          : '-'}
      </td>
    </tr>
  `
    )
    .join('');
}

function adminApprove(id) {
  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx >= 0) {
    bookings[idx].status = 'approved';
    saveBookings(bookings);
    initAdminPage();
  }
}

function adminReject(id) {
  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx >= 0) {
    bookings[idx].status = 'rejected';
    saveBookings(bookings);
    initAdminPage();
  }
}

window.adminApprove = adminApprove;
window.adminReject = adminReject;
