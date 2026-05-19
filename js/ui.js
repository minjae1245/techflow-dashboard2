/* ============================================================
   공통 UI: 모달, 토스트, 확인 다이얼로그
   ============================================================ */

const TFUI = (function () {

  /* ---------- 모달 ---------- */
  function ensureBackdrop() {
    let bd = document.getElementById("tf-modal-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "tf-modal-backdrop";
      bd.className = "modal-backdrop";
      bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(); });
      document.body.appendChild(bd);
    }
    return bd;
  }

  function openModal({ title, body, primaryLabel = "저장", primaryClass = "", onSubmit, onCancel }) {
    const bd = ensureBackdrop();
    bd.innerHTML = "";

    const modal = document.createElement("div");
    modal.className = "modal";

    const head = document.createElement("div");
    head.className = "modal-head";
    head.innerHTML = `<div class="modal-title">${title}</div><button class="modal-close" aria-label="닫기">×</button>`;
    head.querySelector(".modal-close").addEventListener("click", closeModal);

    const bodyEl = document.createElement("div");
    bodyEl.className = "modal-body";
    if (typeof body === "string") bodyEl.innerHTML = body;
    else bodyEl.appendChild(body);

    const foot = document.createElement("div");
    foot.className = "modal-foot";
    foot.innerHTML = `
      <button class="btn btn-ghost" data-action="cancel">취소</button>
      <button class="btn ${primaryClass}" data-action="primary">${primaryLabel}</button>
    `;
    foot.querySelector('[data-action="cancel"]').addEventListener("click", () => { closeModal(); onCancel && onCancel(); });
    foot.querySelector('[data-action="primary"]').addEventListener("click", () => {
      const result = onSubmit && onSubmit(bodyEl);
      if (result !== false) closeModal();
    });

    modal.appendChild(head);
    modal.appendChild(bodyEl);
    modal.appendChild(foot);
    bd.appendChild(modal);
    bd.classList.add("show");

    // 포커스: 첫 입력
    setTimeout(() => {
      const f = bodyEl.querySelector("input, select, textarea");
      if (f) f.focus();
    }, 50);

    // ESC 닫기
    document.addEventListener("keydown", escHandler);
  }

  function closeModal() {
    const bd = document.getElementById("tf-modal-backdrop");
    if (bd) bd.classList.remove("show");
    document.removeEventListener("keydown", escHandler);
  }

  function escHandler(e) { if (e.key === "Escape") closeModal(); }

  /* ---------- 확인 다이얼로그 ---------- */
  function confirm({ title = "확인", message, primaryLabel = "확인", primaryClass = "btn-danger", onConfirm }) {
    openModal({
      title,
      body: `<p style="font-size:13.5px; color:var(--text-2); line-height:1.55;">${message}</p>`,
      primaryLabel,
      primaryClass,
      onSubmit: () => { onConfirm && onConfirm(); return true; }
    });
  }

  /* ---------- 토스트 ---------- */
  function ensureToastHost() {
    let host = document.getElementById("tf-toast-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "tf-toast-host";
      host.className = "toast-host";
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, type = "success", duration = 2400) {
    const host = ensureToastHost();
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    const icon = type === "success" ? "✓" : type === "warning" ? "!" : type === "danger" ? "×" : "i";
    t.innerHTML = `<span class="t-icon">${icon}</span><span>${message}</span>`;
    host.appendChild(t);
    setTimeout(() => {
      t.style.transition = "opacity 0.2s, transform 0.2s";
      t.style.opacity = "0";
      t.style.transform = "translateX(20px)";
      setTimeout(() => t.remove(), 220);
    }, duration);
  }

  /* ---------- 폼 헬퍼: 모달 내부에 form 빌더 ---------- */
  function buildForm(fields) {
    // fields: [{ name, label, type, options?, value?, placeholder? }]
    const wrap = document.createElement("div");
    fields.forEach(f => {
      if (f.row) {
        const r = document.createElement("div");
        r.className = "field-row";
        f.row.forEach(sub => r.appendChild(buildField(sub)));
        wrap.appendChild(r);
      } else {
        wrap.appendChild(buildField(f));
      }
    });
    return wrap;
  }

  function buildField(f) {
    const div = document.createElement("div");
    div.className = "field";
    const lbl = document.createElement("label");
    lbl.textContent = f.label;
    div.appendChild(lbl);

    let input;
    if (f.type === "select") {
      input = document.createElement("select");
      input.className = "select";
      (f.options || []).forEach(opt => {
        const o = document.createElement("option");
        o.value = typeof opt === "object" ? opt.value : opt;
        o.textContent = typeof opt === "object" ? opt.label : opt;
        if (f.value && o.value === String(f.value)) o.selected = true;
        input.appendChild(o);
      });
    } else if (f.type === "textarea") {
      input = document.createElement("textarea");
      input.className = "textarea";
      if (f.value) input.value = f.value;
      if (f.placeholder) input.placeholder = f.placeholder;
    } else {
      input = document.createElement("input");
      input.className = "input";
      input.type = f.type || "text";
      if (f.value !== undefined) input.value = f.value;
      if (f.placeholder) input.placeholder = f.placeholder;
      if (f.min !== undefined) input.min = f.min;
      if (f.max !== undefined) input.max = f.max;
    }
    input.name = f.name;
    div.appendChild(input);
    return div;
  }

  function readForm(bodyEl) {
    const out = {};
    bodyEl.querySelectorAll("input, select, textarea").forEach(el => {
      out[el.name] = el.value;
    });
    return out;
  }

  return { openModal, closeModal, confirm, toast, buildForm, readForm };
})();
