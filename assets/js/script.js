// وظيفة عامة للتبديل بين الجدول/البطاقات حسب التبويب
(function () {
    function toggleView(targetKey, view) {
        const table = document.getElementById(`tableView-${targetKey}`);
        const cards = document.getElementById(`cardView-${targetKey}`);
        if (!table || !cards) return;

        if (view === 'table') {
            table.style.display = 'block';
            cards.style.display = 'none';
        } else {
            table.style.display = 'none';
            cards.style.display = 'flex';
        }

        // تبديل حالة الأزرار
        document.querySelectorAll(`[data-target="${targetKey}"]`).forEach(btn => {
            if (btn.getAttribute('data-view') === view) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }

    // ربط الأزرار
    document.querySelectorAll('[data-view][data-target]').forEach(btn => {
        btn.addEventListener('click', function () {
            const view = this.getAttribute('data-view');     // table | cards
            const key = this.getAttribute('data-target');   // register | purchase | listing
            toggleView(key, view);
        });
    });
})();

// تعبئة الـ Offcanvas بالتفاصيل حسب النوع/المعرف (Mock)
const offcanvasEl = document.getElementById('offcanvasDetails');
offcanvasEl.addEventListener('show.bs.offcanvas', event => {
    const btn = event.relatedTarget;
    const type = btn?.getAttribute('data-type') || '-';
    const id = btn?.getAttribute('data-id') || '-';

    const mapTitles = { register: 'طلب تسجيل', purchase: 'طلب شراء', listing: 'عرض عقاري' };
    const title = mapTitles[type] || 'عنصر';

    const html = `
        <div class="d-flex align-items-center mb-3">
          <div class="stat-icon me-2"><i class="bi bi-info-circle"></i></div>
          <div>
            <div class="fw-bold">${title}</div>
            <div class="text-muted small">رقم: ${id}</div>
          </div>
        </div>
        <ul class="list-group mb-3">
          <li class="list-group-item d-flex justify-content-between"><span class="text-muted">الاسم</span><span>—</span></li>
          <li class="list-group-item d-flex justify-content-between"><span class="text-muted">البريد</span><span>—</span></li>
          <li class="list-group-item d-flex justify-content-between"><span class="text-muted">الجوال</span><span>—</span></li>
          <li class="list-group-item d-flex justify-content-between"><span class="text-muted">تاريخ الإنشاء</span><span>—</span></li>
        </ul>
        <div class="alert alert-info"><i class="bi bi-paperclip"></i> مرفقات/مستندات التحقق إن وجدت تظهر هنا.</div>
      `;
    document.getElementById('detailContent').innerHTML = html;

    // مرّر رقم العنصر للمودال إذا فُتح من داخل الأوفكانفس
    const approveBtn = offcanvasEl.querySelector('[data-action="approve"]');
    const rejectBtn = offcanvasEl.querySelector('[data-action="reject"]');
    approveBtn?.setAttribute('data-id', id);
    rejectBtn?.setAttribute('data-id', id);
});

// ملخص المودال (قبول/رفض)
const actionModal = document.getElementById('actionModal');
actionModal.addEventListener('show.bs.modal', event => {
    const btn = event.relatedTarget;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id') || document.querySelector('#detailContent .text-muted.small')?.textContent?.replace('رقم: ', '') || '-';

    document.getElementById('actionItemId').textContent = id;
    document.getElementById('actionTypeTxt').textContent = action === 'approve' ? 'الموافقة' : 'الرفض';

    // خزن نوع الإجراء للارسال
    actionModal.dataset.action = action;
    actionModal.dataset.id = id;
});

// تنفيذ الإجراء (Mock)
document.getElementById('actionForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const notes = document.getElementById('actionNotes').value.trim();
    const action = actionModal.dataset.action;
    const id = actionModal.dataset.id;

    // TODO: نداء API هنا مثلاً:
    // fetch(`/api/admin/${action}`, { method:'POST', body: JSON.stringify({ id, notes }) })

    const modal = bootstrap.Modal.getInstance(actionModal);
    modal.hide();

    const toastEl = document.getElementById('feedbackToast');
    const toast = new bootstrap.Toast(toastEl);
    toastEl.querySelector('.toast-body').textContent =
        `تم ${action === 'approve' ? 'الموافقة على' : 'رفض'} العنصر ${id} بنجاح.`;
    toast.show();
});

// فلاتر (عرض الشيبس فقط - Mock)
const $ = (s) => document.querySelector(s);
const activeWrap = $('#activeFilters');
const mapStatus = { pending: 'قيد المراجعة', approved: 'مقبول', rejected: 'مرفوض' };
const mapType = { register: 'تسجيل', purchase: 'شراء', listing: 'عرض' };

$('#btnApplyFilters').addEventListener('click', () => {
    const q = $('#globalSearch').value.trim();
    const st = $('#statusFilter').value;
    const ty = $('#typeFilter').value;
    const df = $('#dateFrom').value;
    const dt = $('#dateTo').value;

    // أظهر الشيبس بحسب المدخلات
    let hasAny = false;
    activeWrap.style.display = 'flex';
    [['q', q], ['st', mapStatus[st] || ''], ['ty', mapType[ty] || ''], ['df', df], ['dt', dt]].forEach(([k, v]) => {
        const el = activeWrap.querySelector(`[data-key="${k}"]`).parentElement;
        if (v) { activeWrap.querySelector(`[data-key="${k}"]`).textContent = v; el.style.display = 'inline-flex'; hasAny = true; }
        else { el.style.display = 'none'; }
    });
    if (!hasAny) activeWrap.style.display = 'none';

    // TODO: هنا نطبّق الفلاتر على الجداول أو نطلب من الـ API.
});

activeWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.remove-chip');
    if (!btn) return;
    const key = btn.getAttribute('data-remove');
    if (key === 'q') $('#globalSearch').value = '';
    if (key === 'st') $('#statusFilter').value = '';
    if (key === 'ty') $('#typeFilter').value = '';
    if (key === 'df') $('#dateFrom').value = '';
    if (key === 'dt') $('#dateTo').value = '';
    $('#btnApplyFilters').click();
});

document.getElementById('btnResetFilters').addEventListener('click', () => {
    $('#globalSearch').value = '';
    $('#statusFilter').value = '';
    $('#typeFilter').value = '';
    $('#dateFrom').value = '';
    $('#dateTo').value = '';
    activeWrap.style.display = 'none';
    // TODO: إعادة تحميل البيانات الافتراضية
});