/* ==========================================================================
   SHANE & YULIIA · 17–18.09.2027 — Minimal Heirloom RSVP Ledger Controller
   Live Multi-Couple Supabase Backend · Tracks 2-day attendance, transfers, allergies
   ========================================================================== */

(() => {
  "use strict";

  const RSVP_API_URL = "https://gfkpxyxgrfaumyqalgpg.supabase.co/functions/v1/mywedding-api";
  const WEDDING_SLUG = "shane-yuliia";
  const LOCAL_STORAGE_KEY = "sy_rsvp_replies_v1";
  const PREVIEW_PASSCODE = "18092027"; // Preview mode only (never used when RSVP_API_URL is live)

  const SAMPLE_PREVIEW_REPLIES = [
    {
      id: "sample_1",
      submitted_at: "2026-12-04T16:18:22.000Z",
      full_name: "Hannah & Liam Carter",
      attending: true,
      events: "Both days (Sept 17 & 18)",
      guest_count: 2,
      guest_names: "Liam Carter",
      dietary: "Nut allergy (Hannah)",
      transfer: true,
      airport: "Bologna (BLQ)",
      message: "Flying in from Boston and counting down the months! Villa Cattani Stuart looks like a dream.",
    },
    {
      id: "sample_2",
      submitted_at: "2026-12-04T13:45:10.000Z",
      full_name: "Olena Kovalenko",
      attending: true,
      events: "Both days (Sept 17 & 18)",
      guest_count: 2,
      guest_names: "Dmytro Kovalenko",
      dietary: "",
      transfer: true,
      airport: "Rimini (RMI)",
      message: "So happy for both of you! We cannot wait to hug you in Pesaro.",
    },
    {
      id: "sample_3",
      submitted_at: "2026-12-03T19:02:44.000Z",
      full_name: "Daniel Brooks",
      attending: true,
      events: "Wedding day (Sept 18)",
      guest_count: 1,
      guest_names: "",
      dietary: "Gluten-free",
      transfer: false,
      airport: "",
      message: "Driving down from Florence — see you Saturday afternoon!",
    },
    {
      id: "sample_4",
      submitted_at: "2026-12-02T11:30:00.000Z",
      full_name: "Claire & Nathan Miller",
      attending: false,
      events: "Declined",
      guest_count: 0,
      guest_names: "",
      dietary: "",
      transfer: false,
      airport: "",
      message: "Sending all our love from Chicago — wishing you the most magical weekend in Italy!",
    }
  ];

  /* Ornate Double-Border Inverted-Corner Frame + Corner Diamond Pips */
  const framePath = (w, h, inset, r) => {
    const x1 = inset;
    const x2 = w - inset;
    const y1 = inset;
    const y2 = h - inset;
    return `M${x1 + r} ${y1} H${x2 - r} A${r} ${r} 0 0 0 ${x2} ${y1 + r} V${y2 - r} A${r} ${r} 0 0 0 ${x2 - r} ${y2} H${x1 + r} A${r} ${r} 0 0 0 ${x1} ${y2 - r} V${y1 + r} A${r} ${r} 0 0 0 ${x1 + r} ${y1} Z`;
  };

  const cornerPipsSvg = (w, h, inset, r, color) => {
    const d = 2.1;
    const off = inset + r * 0.34;
    const pts = [[off, off], [w - off, off], [w - off, h - off], [off, h - off]];
    return pts
      .map(
        ([cx, cy]) =>
          `<path d="M ${cx.toFixed(1)},${(cy - d).toFixed(1)} L ${(cx + d).toFixed(1)},${cy.toFixed(1)} L ${cx.toFixed(1)},${(cy + d).toFixed(1)} L ${(cx - d).toFixed(1)},${cy.toFixed(1)} Z" fill="${color}" opacity="0.82"></path>`
      )
      .join("");
  };

  const paintOrnateFrame = (svg) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    const color = svg.getAttribute("data-ornate-frame") || "var(--gold-deep)";
    svg.innerHTML =
      `<path d="${framePath(rect.width, rect.height, 12, 16)}" fill="none" stroke="${color}" stroke-width="1"></path>` +
      `<path d="${framePath(rect.width, rect.height, 17, 13)}" fill="none" stroke="${color}" stroke-width="0.6" opacity="0.7"></path>` +
      cornerPipsSvg(rect.width, rect.height, 12, 16, color);
  };

  document.querySelectorAll("svg[data-ornate-frame]").forEach((svg) => {
    paintOrnateFrame(svg);
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => paintOrnateFrame(svg)).observe(svg);
    }
  });

  const gateSection = document.getElementById("salon-gate");
  const gateForm = document.getElementById("gate-form");
  const passwordInput = document.getElementById("salon-password");
  const gateError = document.getElementById("gate-error");
  const gateSubmit = document.getElementById("gate-submit");
  const gateHint = document.getElementById("gate-preview-hint");
  const dashboard = document.getElementById("salon-dashboard");
  const demoBanner = document.getElementById("demo-banner");
  const repliesList = document.getElementById("replies-list");
  const searchInput = document.getElementById("salon-search-input");
  const kpiBtns = Array.from(document.querySelectorAll(".kpi-box[data-filter]"));
  const filterStatusSep = document.getElementById("filter-status-sep");
  const clearFilterBtn = document.getElementById("btn-clear-filter");
  const refreshBtn = document.getElementById("btn-refresh");
  const exportBtn = document.getElementById("btn-export");
  const lockBtn = document.getElementById("btn-lock");

  const kpiYes = document.getElementById("kpi-yes");
  const kpiNo = document.getElementById("kpi-no");
  const kpiGuests = document.getElementById("kpi-guests");
  const kpiTransfer = document.getElementById("kpi-transfer");

  let activePassword = "";
  let allReplies = [];
  let activeFilter = "all";
  let searchQuery = "";

  if (!RSVP_API_URL && gateHint) {
    gateHint.hidden = false;
  }

  const esc = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const pad2 = (n) => String(n).padStart(2, "0");

  const formatTimestamp = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  };

  const normalizeRow = (r) => ({
    id: r.id || "",
    submitted_at: r.submitted_at || r.timestamp || "",
    full_name: String(r.full_name || "").trim(),
    attending:
      r.attending === true ||
      String(r.attending).toLowerCase() === "true" ||
      String(r.attending).toLowerCase() === "yes",
    events: String(r.events || "").trim(),
    guest_count: Number(r.guest_count) || 0,
    guest_names: String(r.guest_names || "").trim(),
    dietary: String(r.dietary || "").trim(),
    transfer:
      r.transfer === true ||
      String(r.transfer).toLowerCase() === "true" ||
      String(r.transfer).toLowerCase() === "yes",
    airport: String(r.airport || "").trim(),
    message: String(r.message || "").trim()
  });

  const fetchReplies = async (password) => {
    if (RSVP_API_URL) {
      const res = await fetch(RSVP_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "list_rsvps", wedding_slug: WEDDING_SLUG, password })
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401 || (data && data.error === "unauthorized")) {
        throw new Error("unauthorized");
      }
      if (!res.ok || !data || data.ok === false) {
        throw new Error("server");
      }
      return Array.isArray(data.replies) ? data.replies.map(normalizeRow) : [];
    }

    if (password !== PREVIEW_PASSCODE) {
      throw new Error("unauthorized");
    }
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
    } catch {}
    const combined = stored.length > 0 ? stored : SAMPLE_PREVIEW_REPLIES;
    return combined.map(normalizeRow);
  };

  const updateKPIs = (rows) => {
    let attendingParties = 0;
    let decliningParties = 0;
    let totalGuests = 0;
    let transferGuests = 0;

    rows.forEach((r) => {
      if (r.attending) {
        attendingParties += 1;
        const count = Math.max(1, r.guest_count);
        totalGuests += count;
        if (r.transfer) transferGuests += count;
      } else {
        decliningParties += 1;
      }
    });

    if (kpiYes) kpiYes.textContent = String(attendingParties);
    if (kpiNo) kpiNo.textContent = String(decliningParties);
    if (kpiGuests) kpiGuests.textContent = String(totalGuests);
    if (kpiTransfer) kpiTransfer.textContent = String(transferGuests);
  };

  const syncFilterUI = () => {
    kpiBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-filter") === activeFilter ? "true" : "false");
    });
    const isFiltered = activeFilter !== "all";
    if (filterStatusSep) filterStatusSep.hidden = !isFiltered;
    if (clearFilterBtn) clearFilterBtn.hidden = !isFiltered;
  };

  const getFilteredReplies = () => {
    const q = searchQuery.trim().toLowerCase();
    return allReplies.filter((r) => {
      if (activeFilter === "yes" && !r.attending) return false;
      if (activeFilter === "no" && r.attending) return false;
      if (activeFilter === "transfer" && !(r.attending && r.transfer)) return false;
      if (q) {
        const hay = `${r.full_name} ${r.guest_names} ${r.dietary} ${r.airport} ${r.events} ${r.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  const renderReplies = () => {
    if (!repliesList) return;
    const rows = getFilteredReplies();

    if (!rows.length) {
      repliesList.innerHTML = `<div class="ledger-empty">No replies match this selection yet.</div>`;
      return;
    }

    repliesList.innerHTML = rows
      .map((r) => {
        const count = Math.max(1, r.guest_count);
        const isBoth = r.events.toLowerCase().includes("both");
        const shortTag = r.attending
          ? isBoth
            ? `BOTH DAYS &middot; ${count}`
            : `SEPT 18 &middot; ${count}`
          : "DECLINED";

        const metaParts = [formatTimestamp(r.submitted_at)];
        if (r.attending) {
          if (r.transfer) {
            metaParts.push(r.airport ? `transfer · ${r.airport}` : "transfer requested");
          } else {
            metaParts.push("own transport");
          }
        }

        const badgeHtml = `<span class="status-tag ${r.attending ? "status-tag--yes" : "status-tag--no"}">${shortTag}</span>`;

        const fieldLines = [];
        if (r.attending && r.guest_names) {
          fieldLines.push(`<p><span class="guest-field-label">Companions:</span> ${esc(r.guest_names)}</p>`);
        }
        if (r.attending && r.dietary) {
          fieldLines.push(`<p><span class="guest-field-label">Allergies / Dietary:</span> ${esc(r.dietary)}</p>`);
        }
        const fieldsHtml = fieldLines.length ? `<div class="guest-fields">${fieldLines.join("")}</div>` : "";

        const quoteHtml = r.message
          ? `<p class="guest-quote">&ldquo;${esc(r.message)}&rdquo;</p>`
          : "";

        return `
          <article class="guest-card">
            <div class="guest-card-top">
              <div>
                <h2 class="guest-name">${esc(r.full_name)}</h2>
                <p class="guest-meta">${esc(metaParts.filter(Boolean).join(" · "))}</p>
              </div>
              ${badgeHtml}
            </div>
            ${fieldsHtml}
            ${quoteHtml}
          </article>
        `;
      })
      .join("");
  };

  const loadAndRender = async (password) => {
    const rows = await fetchReplies(password);
    allReplies = rows.sort((a, b) => Date.parse(b.submitted_at || 0) - Date.parse(a.submitted_at || 0));
    updateKPIs(allReplies);
    syncFilterUI();
    renderReplies();
  };

  if (gateForm) {
    gateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pw = (passwordInput ? passwordInput.value : "").trim();
      if (!pw) {
        gateError.textContent = "Please enter your password.";
        gateError.hidden = false;
        return;
      }

      gateError.hidden = true;
      gateSubmit.disabled = true;
      gateSubmit.textContent = "Verifying…";

      try {
        await loadAndRender(pw);
        activePassword = pw;
        gateSection.hidden = true;
        dashboard.hidden = false;
        if (!RSVP_API_URL && demoBanner) demoBanner.hidden = false;
      } catch (err) {
        gateError.textContent =
          err && err.message === "unauthorized"
            ? "Incorrect password. Please try again."
            : "Could not load replies right now. Please try again.";
        gateError.hidden = false;
      } finally {
        gateSubmit.disabled = false;
        gateSubmit.textContent = "Enter";
      }
    });
  }

  kpiBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-filter") || "all";
      activeFilter = activeFilter === target && target !== "all" ? "all" : target;
      syncFilterUI();
      renderReplies();
    });
  });

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener("click", () => {
      activeFilter = "all";
      syncFilterUI();
      renderReplies();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      renderReplies();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      if (!activePassword) return;
      refreshBtn.disabled = true;
      refreshBtn.textContent = "Loading…";
      try {
        await loadAndRender(activePassword);
      } finally {
        refreshBtn.disabled = false;
        refreshBtn.textContent = "Refresh";
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const headers = ["Date", "Full Name", "Attending", "Events", "Guests", "Companions", "Allergies / Dietary", "Airport Transfer", "Arrival Airport", "Message"];
      const csvEsc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const lines = [
        headers.map(csvEsc).join(","),
        ...allReplies.map((r) =>
          [
            formatTimestamp(r.submitted_at),
            r.full_name,
            r.attending ? "Yes" : "No",
            r.events,
            r.attending ? Math.max(1, r.guest_count) : 0,
            r.guest_names,
            r.dietary,
            r.attending ? (r.transfer ? "Yes" : "No") : "No",
            r.attending && r.transfer ? r.airport : "",
            r.message
          ]
            .map(csvEsc)
            .join(",")
        )
      ];
      const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shane-yuliia-rsvps-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener("click", () => {
      activePassword = "";
      allReplies = [];
      activeFilter = "all";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      if (passwordInput) passwordInput.value = "";
      dashboard.hidden = true;
      gateSection.hidden = false;
      if (passwordInput) passwordInput.focus();
    });
  }
})();
