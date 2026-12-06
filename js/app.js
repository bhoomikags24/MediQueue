/**
 * MediQueue Live Full-Stack Frontend Client
 * Connects all 6 pages to the Java OOP REST API (/api/*).
 */
(function () {
  const AVATAR_COLORS = ["av-blue", "av-amber", "av-purple", "av-teal", "av-rose", "av-indigo"];

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function avatarClass(name) {
    let sum = 0;
    for (const ch of String(name || "")) sum += ch.charCodeAt(0);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function statusBadge(status) {
    const s = String(status || "");
    const lower = s.toLowerCase();
    let cls = "badge-general";
    if (lower === "consulting" || lower === "in consultation" || lower === "follow-up") cls = "badge-consulting";
    else if (lower === "waiting" || lower === "pending" || lower === "urgent") cls = "badge-waiting";
    else if (lower === "scheduled" || lower === "inpatient") cls = "badge-scheduled";
    else if (lower === "completed" || lower === "available") cls = "badge-completed";
    else if (lower === "emergency" || lower === "cancelled" || lower === "priority triage") cls = "badge-emergency";
    else if (lower === "afternoon shift" || lower === "on leave") cls = "badge-break";
    return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
  }

  function showToast(message, isError = false) {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast" + (isError ? " toast-error" : "");
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4200);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function pad2(n) {
    return String(Number(n) || 0).padStart(2, "0");
  }

  function wireTableSearch(inputSelector, tableBodySelector) {
    const input = document.querySelector(inputSelector);
    if (!input) return;
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      const rows = document.querySelectorAll(`${tableBodySelector} tr`);
      rows.forEach((row) => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // ---------- Page 1: Dashboard (index.html) ----------
  async function initDashboard() {
    async function refresh() {
      const data = await api("/api/dashboard");
      const { stats, queueOverview, todayAppointments, availableDoctors } = data;

      document.getElementById("stat-total-patients").textContent = stats.totalPatients;
      document.getElementById("stat-available-doctors").textContent = pad2(stats.availableDoctors);
      document.getElementById("stat-today-appointments").textContent = pad2(stats.todayAppointments);
      document.getElementById("stat-waiting-patients").textContent = pad2(stats.waitingPatients);

      // Donut Chart & Legend
      const total = queueOverview.total || 1;
      const deg1 = (queueOverview.consulting / total) * 360;
      const deg2 = deg1 + (queueOverview.waiting / total) * 360;
      const donut = document.getElementById("dashboard-donut");
      if (donut) {
        donut.style.background = `conic-gradient(#2596E8 0deg ${deg1.toFixed(1)}deg, #F59E0B ${deg1.toFixed(1)}deg ${deg2.toFixed(1)}deg, #34C38F ${deg2.toFixed(1)}deg 360deg)`;
      }
      document.getElementById("donut-total-count").textContent = queueOverview.total;
      document.getElementById("legend-consulting-count").textContent = pad2(queueOverview.consulting);
      document.getElementById("legend-waiting-count").textContent = pad2(queueOverview.waiting);
      document.getElementById("legend-completed-count").textContent = pad2(queueOverview.completed);

      if (queueOverview.activeToken) {
        document.getElementById("active-token-summary").innerHTML =
          `Active Token: <strong style="color: var(--navy-primary);">${escapeHtml(queueOverview.activeToken.tokenNumber)}</strong> (${escapeHtml(queueOverview.activeToken.roomNumber)})`;
      }

      // Today's Appointments Table
      const tbody = document.getElementById("dashboard-appointments-body");
      tbody.innerHTML = todayAppointments.map((a) => `
        <tr>
          <td>
            <div class="user-cell">
              <span class="avatar-initials ${avatarClass(a.patientName)}">${escapeHtml(initials(a.patientName))}</span>
              <span>${escapeHtml(a.patientName)}</span>
            </div>
          </td>
          <td>${escapeHtml(a.doctorName)}</td>
          <td>${escapeHtml(a.department)}</td>
          <td>${escapeHtml(a.appointmentTime)}</td>
          <td>${statusBadge(a.status)}</td>
        </tr>
      `).join("");

      // Available Doctors Cards
      const docGrid = document.getElementById("dashboard-doctors-grid");
      docGrid.innerHTML = availableDoctors.map((d) => `
        <article class="doctor-card">
          <div class="doctor-card-top">
            <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="doctor-avatar">
            <div class="doctor-meta">
              <h3 class="doctor-name">${escapeHtml(d.fullName)}</h3>
              <p class="doctor-role">${escapeHtml(d.specialization.split("(")[0].trim())}</p>
              <p class="doctor-dept">${escapeHtml(d.department)}</p>
            </div>
          </div>
          <div class="doctor-card-footer">
            <span class="badge badge-available"><span class="badge-dot"></span>${escapeHtml(d.availability)}</span>
            <a href="appointments.html?doctor=${encodeURIComponent(d.id)}" class="btn-icon" title="Book Appointment with ${escapeHtml(d.fullName)}" aria-label="Book appointment with ${escapeHtml(d.fullName)}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </a>
          </div>
        </article>
      `).join("");
    }

    await refresh();
    wireTableSearch(".search-input", "#dashboard-appointments-body");
  }

  // ---------- Page 2: Patients (patients.html) ----------
  async function initPatients() {
    const form = document.getElementById("patient-form");
    const tbody = document.getElementById("patients-directory-body");
    const idInput = document.getElementById("patient-id");
    const nextPill = document.getElementById("next-patient-pill");
    const countFooter = document.getElementById("patients-count-footer");

    async function loadPatients() {
      const data = await api("/api/patients");
      if (idInput) idInput.value = data.nextId;
      if (nextPill) nextPill.textContent = `Next Auto ID: ${data.nextId}`;
      if (countFooter) {
        countFooter.innerHTML = `Showing <strong>1–${data.patients.length}</strong> of <strong>${data.totalCount}</strong> registered patients`;
      }
      tbody.innerHTML = data.patients.map((p) => `
        <tr>
          <td><span class="code-pill">${escapeHtml(p.id)}</span></td>
          <td>
            <div class="user-cell">
              <span class="avatar-initials ${avatarClass(p.fullName)}">${escapeHtml(initials(p.fullName))}</span>
              <div>
                <span>${escapeHtml(p.fullName)}</span>
                <span class="user-cell-sub">${escapeHtml(p.address)}</span>
              </div>
            </div>
          </td>
          <td>${pad2(p.age)} yrs / ${escapeHtml(p.gender)}</td>
          <td><span class="badge badge-emergency">${escapeHtml(p.bloodGroup)}</span></td>
          <td>${escapeHtml(p.phone)}<span class="user-cell-sub">${escapeHtml(p.email)}</span></td>
          <td>${statusBadge(p.patientType)}</td>
          <td>${escapeHtml(p.emergencyContact)}</td>
          <td>${escapeHtml(p.medicalHistory || "No chronic notes")}</td>
        </tr>
      `).join("");
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await api("/api/patients", { method: "POST", body: JSON.stringify(payload) });
        showToast(res.message);
        form.reset();
        await loadPatients();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    await loadPatients();
    wireTableSearch(".search-input", "#patients-directory-body");
  }

  // ---------- Page 3: Doctors (doctors.html) ----------
  async function initDoctors() {
    const form = document.getElementById("doctor-form");
    const cardsGrid = document.getElementById("doctors-cards-grid");
    const tbody = document.getElementById("doctors-directory-body");

    async function loadDoctors() {
      const data = await api("/api/doctors");
      const { stats, doctors, nextId } = data;
      document.getElementById("stat-total-doctors").textContent = pad2(stats.totalDoctors);
      document.getElementById("stat-general-doctors").textContent = pad2(stats.generalDoctors);
      document.getElementById("stat-specialist-doctors").textContent = pad2(stats.specialistDoctors);
      document.getElementById("stat-available-doctors").textContent = pad2(stats.availableDoctors);
      const docIdInput = document.getElementById("doc-id");
      const nextPill = document.getElementById("next-doctor-pill");
      if (docIdInput) docIdInput.value = nextId;
      if (nextPill) nextPill.textContent = `Next ID: ${nextId}`;

      cardsGrid.innerHTML = doctors.map((d) => {
        const catBadge = d.category === "GeneralDoctor" ? "badge-general" : "badge-specialist";
        const nextToggle = d.availability === "Available" ? "In Consultation" : "Available";
        return `
          <article class="doctor-detail-card">
            <div class="doctor-detail-header">
              <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="doctor-avatar-lg">
              <div class="doctor-meta">
                <div class="doctor-id-row">
                  <span class="code-pill">${escapeHtml(d.id)}</span>
                  <span class="badge ${catBadge}">${escapeHtml(d.category)}</span>
                </div>
                <h3 class="doctor-name">${escapeHtml(d.fullName)}</h3>
                <p class="doctor-role">${escapeHtml(d.specialization)}</p>
                <p class="doctor-dept">${escapeHtml(d.department)} &bull; ${escapeHtml(d.roomNumber)}</p>
              </div>
            </div>
            <div class="doctor-specs-grid">
              <div class="spec-item">
                <span class="spec-label">Experience</span>
                <span class="spec-value">${pad2(d.experienceYears)} Years</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Consultation Fee</span>
                <span class="spec-value">&#8377;${Number(d.consultationFee).toLocaleString("en-IN")}</span>
              </div>
            </div>
            <div class="doctor-card-footer">
              ${statusBadge(d.availability)}
              <div class="action-group">
                <button type="button" class="btn-xs" data-toggle-doc="${escapeHtml(d.id)}" data-next-status="${escapeHtml(nextToggle)}">
                  Set ${escapeHtml(nextToggle === "Available" ? "Available" : "Busy")}
                </button>
                <a href="appointments.html?doctor=${encodeURIComponent(d.id)}" class="btn btn-outline btn-sm">Book Slot</a>
              </div>
            </div>
          </article>
        `;
      }).join("");

      tbody.innerHTML = doctors.map((d) => {
        const catBadge = d.category === "GeneralDoctor" ? "badge-general" : "badge-specialist";
        return `
          <tr>
            <td><span class="code-pill">${escapeHtml(d.id)}</span></td>
            <td>
              <div class="user-cell">
                <img src="${escapeHtml(d.avatarPath)}" alt="${escapeHtml(d.fullName)}" class="avatar-sm">
                <span>${escapeHtml(d.fullName)}</span>
              </div>
            </td>
            <td><span class="badge ${catBadge}">${escapeHtml(d.category)}</span></td>
            <td>${escapeHtml(d.specialization)}</td>
            <td>${escapeHtml(d.department)}</td>
            <td>${pad2(d.experienceYears)} Years</td>
            <td><strong>&#8377;${Number(d.consultationFee).toLocaleString("en-IN")}</strong></td>
            <td>${statusBadge(d.availability)}</td>
          </tr>
        `;
      }).join("");
    }

    cardsGrid.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-toggle-doc]");
      if (!btn) return;
      try {
        const res = await api("/api/doctors/status", {
          method: "PATCH",
          body: JSON.stringify({
            doctorId: btn.dataset.toggleDoc,
            availability: btn.dataset.nextStatus
          })
        });
        showToast(res.message);
        await loadDoctors();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await api("/api/doctors", { method: "POST", body: JSON.stringify(payload) });
        showToast(res.message);
        form.reset();
        await loadDoctors();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    await loadDoctors();
    wireTableSearch(".search-input", "#doctors-directory-body");
  }

  // ---------- Page 4: Appointments (appointments.html) ----------
  async function initAppointments() {
    const form = document.getElementById("appointment-form");
    const docSelect = document.getElementById("apt-doctor");
    const deptSelect = document.getElementById("apt-dept");
    const tbody = document.getElementById("upcoming-appointments-body");
    let doctorsCache = [];

    function updateSummaryPanel() {
      const selectedDoc = doctorsCache.find((d) => d.id === docSelect.value) || doctorsCache[0];
      const aptId = document.getElementById("apt-id").value || "APT-2026-0389";
      const dateVal = document.getElementById("apt-date").value || "2026-12-06";
      const timeVal = document.getElementById("apt-time").value || "12:00 PM";
      const priorityVal = document.getElementById("apt-priority").value || "Normal";
      const typeVal = document.getElementById("apt-type").value || "In-Person Consultation";

      if (selectedDoc) {
        document.getElementById("sum-doctor-avatar").src = selectedDoc.avatarPath;
        document.getElementById("sum-doctor-name").textContent = selectedDoc.fullName;
        document.getElementById("sum-doctor-dept").textContent = `${selectedDoc.department} • ${selectedDoc.roomNumber}`;
        const fee = Number(selectedDoc.consultationFee);
        document.getElementById("sum-doc-fee").textContent = `₹${fee.toFixed(2)}`;
        document.getElementById("sum-total-fee").textContent = `₹${(fee + 50).toFixed(2)}`;
        document.getElementById("sum-slot-time").textContent = `${timeVal} (${selectedDoc.slotMinutes} mins)`;
      }
      document.getElementById("sum-apt-id").textContent = aptId;
      document.getElementById("sum-date").textContent = dateVal;
      document.getElementById("sum-priority").innerHTML = statusBadge(priorityVal);
      document.getElementById("sum-type").textContent = typeVal;
    }

    async function loadAppointments() {
      const data = await api("/api/appointments");
      doctorsCache = data.doctors || [];
      document.getElementById("apt-id").value = data.nextId;
      document.getElementById("sum-est-token").textContent = data.nextToken;

      const currentVal = docSelect.value;
      docSelect.innerHTML = `<option value="">Choose a doctor</option>` + doctorsCache.map((d) =>
        `<option value="${escapeHtml(d.id)}">${escapeHtml(d.fullName)} – ${escapeHtml(d.specialization.split("(")[0].trim())} (₹${d.consultationFee})</option>`
      ).join("");

      const params = new URLSearchParams(window.location.search);
      const urlDoc = params.get("doctor");
      if (urlDoc && doctorsCache.some((d) => d.id === urlDoc)) {
        docSelect.value = urlDoc;
        const matched = doctorsCache.find((d) => d.id === urlDoc);
        if (matched) deptSelect.value = matched.department;
      } else if (currentVal) {
        docSelect.value = currentVal;
      }

      tbody.innerHTML = data.appointments.map((a) => `
        <tr>
          <td><span class="code-pill">${escapeHtml(a.appointmentId)}</span></td>
          <td>
            <div class="user-cell">
              <span class="avatar-initials ${avatarClass(a.patientName)}">${escapeHtml(initials(a.patientName))}</span>
              <div>
                <span>${escapeHtml(a.patientName)}</span>
                <span class="user-cell-sub">${escapeHtml(a.patientId)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(a.doctorName)}</td>
          <td>${escapeHtml(a.department)}</td>
          <td>${escapeHtml(a.appointmentDate)} &bull; ${escapeHtml(a.appointmentTime)}</td>
          <td>${statusBadge(a.priority)}</td>
          <td>${escapeHtml(a.appointmentType)}</td>
          <td>${statusBadge(a.status)}</td>
        </tr>
      `).join("");

      updateSummaryPanel();
    }

    docSelect.addEventListener("change", () => {
      const doc = doctorsCache.find((d) => d.id === docSelect.value);
      if (doc) deptSelect.value = doc.department;
      updateSummaryPanel();
    });

    ["apt-id", "apt-date", "apt-time", "apt-priority", "apt-type"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", updateSummaryPanel);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await api("/api/appointments", { method: "POST", body: JSON.stringify(payload) });
        showToast(res.message);
        form.reset();
        document.getElementById("apt-date").value = "2026-12-06";
        await loadAppointments();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    await loadAppointments();
    wireTableSearch(".search-input", "#upcoming-appointments-body");
  }

  // ---------- Page 5: Patient Queue (queue.html) ----------
  async function initQueue() {
    const callNextBtn = document.getElementById("call-next-btn");
    const tbody = document.getElementById("queue-table-body");

    async function loadQueue() {
      const data = await api("/api/queue");
      const { stats, currentConsultation, nextToken, emergencyQueue, queue } = data;

      document.getElementById("q-stat-total").textContent = pad2(stats.total);
      document.getElementById("q-stat-waiting").textContent = pad2(stats.waiting);
      document.getElementById("q-stat-consulting").textContent = pad2(stats.consulting);
      document.getElementById("q-stat-completed").textContent = pad2(stats.completed);

      if (currentConsultation) {
        document.getElementById("now-token").textContent = currentConsultation.tokenNumber;
        document.getElementById("now-patient").textContent = currentConsultation.patientName;
        document.getElementById("now-meta").textContent = `Patient ID: ${currentConsultation.patientId} • ${currentConsultation.roomNumber}`;
        document.getElementById("now-doctor").textContent = currentConsultation.doctorName;
        document.getElementById("now-dept").textContent = currentConsultation.department;
        document.getElementById("now-time").textContent = currentConsultation.appointmentTime;
        document.getElementById("now-status-wrap").innerHTML = statusBadge(currentConsultation.status);
      } else {
        document.getElementById("now-token").textContent = "---";
        document.getElementById("now-patient").textContent = "No active consultation";
        document.getElementById("now-meta").textContent = "Click 'Call Next Token' to begin";
      }

      document.getElementById("next-up-label").innerHTML = nextToken
        ? `Next in Queue: <strong style="color:#FFFFFF;">${escapeHtml(nextToken.tokenNumber)} (${escapeHtml(nextToken.patientName)})</strong>`
        : "Queue clear — no waiting tokens";

      // Emergency Priority Desk
      document.getElementById("emergency-count-badge").innerHTML =
        `<span class="emergency-dot" aria-hidden="true"></span> ${emergencyQueue.length} Active`;
      const emergList = document.getElementById("emergency-list-container");
      emergList.innerHTML = emergencyQueue.length
        ? emergencyQueue.map((item) => `
          <div class="emergency-item">
            <div>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                <span class="token-pill token-emergency">${escapeHtml(item.tokenNumber)}</span>
                <span class="emergency-patient-name">${escapeHtml(item.patientName)}</span>
              </div>
              <p class="emergency-note">${escapeHtml(item.triageNote)} &bull; ${escapeHtml(item.doctorName)} (${escapeHtml(item.department)})</p>
            </div>
            <button type="button" class="btn-xs btn-xs-danger" data-q-token="${escapeHtml(item.tokenNumber)}" data-q-status="Consulting">Admit Now</button>
          </div>
        `).join("")
        : `<p style="font-size:0.85rem; color:var(--text-secondary);">No active emergency triage patients.</p>`;

      // Queue Table
      tbody.innerHTML = queue.map((t) => {
        const tokenCls = t.tokenNumber.startsWith("E-") ? "token-pill token-emergency" : "token-pill";
        let actions = "";
        if (t.status === "Waiting" || t.status === "Emergency") {
          actions = `<button type="button" class="btn-xs btn-xs-teal" data-q-token="${escapeHtml(t.tokenNumber)}" data-q-status="Consulting">Start</button>`;
        } else if (t.status === "Consulting") {
          actions = `<button type="button" class="btn-xs btn-xs-teal" data-q-token="${escapeHtml(t.tokenNumber)}" data-q-status="Completed">Complete</button>`;
        } else {
          actions = `<span style="font-size:0.75rem; color:var(--text-muted);">Done</span>`;
        }
        return `
          <tr>
            <td><span class="${tokenCls}">${escapeHtml(t.tokenNumber)}</span></td>
            <td>
              <div class="user-cell">
                <span class="avatar-initials ${avatarClass(t.patientName)}">${escapeHtml(initials(t.patientName))}</span>
                <div>
                  <span>${escapeHtml(t.patientName)}</span>
                  <span class="user-cell-sub">${escapeHtml(t.roomNumber)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHtml(t.doctorName)}</td>
            <td>${escapeHtml(t.priority)}</td>
            <td>${escapeHtml(t.appointmentTime)}</td>
            <td>${statusBadge(t.status)}</td>
            <td><div class="action-group">${actions}</div></td>
          </tr>
        `;
      }).join("");
    }

    if (callNextBtn) {
      callNextBtn.addEventListener("click", async () => {
        try {
          const res = await api("/api/queue/call-next", { method: "POST" });
          showToast(res.message);
          await loadQueue();
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-q-token]");
      if (!btn) return;
      try {
        const res = await api("/api/queue/status", {
          method: "PATCH",
          body: JSON.stringify({
            tokenNumber: btn.dataset.qToken,
            status: btn.dataset.qStatus
          })
        });
        showToast(res.message);
        await loadQueue();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    await loadQueue();
    wireTableSearch(".search-input", "#queue-table-body");
  }

  // ---------- Page 6: History (history.html) ----------
  async function initHistory() {
    const filterForm = document.getElementById("history-filter-form");
    const tbody = document.getElementById("history-table-body");
    const footerCount = document.getElementById("history-count-footer");

    async function loadHistory(paramsObj = {}) {
      const qs = new URLSearchParams();
      if (paramsObj.query) qs.set("query", paramsObj.query);
      if (paramsObj.department) qs.set("department", paramsObj.department);
      if (paramsObj.status) qs.set("status", paramsObj.status);
      if (paramsObj.date) qs.set("date", paramsObj.date);

      const data = await api(`/api/history?${qs.toString()}`);
      const { stats, records } = data;

      document.getElementById("h-stat-total").textContent = Number(stats.totalAppointments).toLocaleString("en-IN");
      document.getElementById("h-stat-completed").textContent = Number(stats.completedAppointments).toLocaleString("en-IN");
      document.getElementById("h-stat-cancelled").textContent = stats.cancelledAppointments;
      document.getElementById("h-stat-pending").textContent = stats.pendingAppointments;

      footerCount.innerHTML = `Showing <strong>${records.length}</strong> matching records (out of <strong>${Number(stats.totalAppointments).toLocaleString("en-IN")}</strong> total)`;

      tbody.innerHTML = records.length
        ? records.map((r) => {
          const isPending = r.historyStatus === "Pending";
          const actionHtml = isPending
            ? `<div class="action-group">
                 <button type="button" class="btn-xs btn-xs-teal" data-apt-id="${escapeHtml(r.appointmentId)}" data-apt-status="Completed">Complete</button>
                 <button type="button" class="btn-xs btn-xs-danger" data-apt-id="${escapeHtml(r.appointmentId)}" data-apt-status="Cancelled">Cancel</button>
               </div>`
            : `<span style="font-size:0.75rem; color:var(--text-muted);">Archived</span>`;
          return `
            <tr>
              <td><span class="code-pill">${escapeHtml(r.appointmentId)}</span></td>
              <td>
                <div class="user-cell">
                  <span class="avatar-initials ${avatarClass(r.patientName)}">${escapeHtml(initials(r.patientName))}</span>
                  <span>${escapeHtml(r.patientName)}</span>
                </div>
              </td>
              <td>${escapeHtml(r.doctorName)}</td>
              <td>${escapeHtml(r.department)}</td>
              <td>${escapeHtml(r.appointmentDate)}</td>
              <td>${escapeHtml(r.appointmentTime)}</td>
              <td><strong>&#8377;${Number(r.consultationFee).toLocaleString("en-IN")}</strong></td>
              <td>${statusBadge(r.historyStatus)}</td>
              <td>${actionHtml}</td>
            </tr>
          `;
        }).join("")
        : `<tr><td colspan="9" style="text-align:center; padding:24px; color:var(--text-secondary);">No appointment records match the current filter.</td></tr>`;
    }

    filterForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const params = Object.fromEntries(new FormData(filterForm).entries());
      await loadHistory(params);
    });

    filterForm.addEventListener("reset", async () => {
      setTimeout(() => loadHistory({}), 0);
    });

    const topSearch = document.querySelector(".top-header .search-input");
    if (topSearch) {
      topSearch.addEventListener("input", () => {
        loadHistory({ query: topSearch.value });
      });
    }

    tbody.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-apt-id]");
      if (!btn) return;
      try {
        const res = await api("/api/appointments/status", {
          method: "PATCH",
          body: JSON.stringify({
            appointmentId: btn.dataset.aptId,
            status: btn.dataset.aptStatus
          })
        });
        showToast(res.message);
        const params = Object.fromEntries(new FormData(filterForm).entries());
        await loadHistory(params);
      } catch (err) {
        showToast(err.message, true);
      }
    });

    await loadHistory({});
  }

  // ---------- Bootstrapper ----------
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    const runners = {
      dashboard: initDashboard,
      patients: initPatients,
      doctors: initDoctors,
      appointments: initAppointments,
      queue: initQueue,
      history: initHistory
    };
    const fn = runners[page];
    if (fn) {
      fn().catch((err) => {
        console.error(err);
        showToast("Backend server offline. Start MediQueue Java Server on port 8080.", true);
      });
    }
  });
})();
