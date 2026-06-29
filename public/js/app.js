/* ─────────────────────────────────────────────
   RetailMS – Main Application JavaScript
   ───────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

  // ── Sidebar toggle (mobile) ──────────────────
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebar       = document.getElementById('sidebar');
  const wrapper       = document.getElementById('wrapper');

  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar-open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
      if (
        window.innerWidth < 992 &&
        sidebar.classList.contains('sidebar-open') &&
        !sidebar.contains(e.target) &&
        !sidebarToggle.contains(e.target)
      ) {
        sidebar.classList.remove('sidebar-open');
      }
    });
  }

  // ── Auto-dismiss alerts after 5 seconds ───────
  document.querySelectorAll('.alert.alert-dismissible').forEach(alert => {
    setTimeout(() => {
      const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
      bsAlert.close();
    }, 5000);
  });

  // ── Mark active sidebar link ──────────────────
  const currentPath = window.location.pathname;
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPath.startsWith(href) && href !== '/') {
      link.classList.add('active');
    }
  });

  // ── Confirm dangerous actions ────────────────
  document.querySelectorAll('[data-confirm]').forEach(el => {
    el.addEventListener('click', (e) => {
      const msg = el.getAttribute('data-confirm') || 'Are you sure?';
      if (!window.confirm(msg)) {
        e.preventDefault();
      }
    });
  });

  // ── Handle method override forms (PUT/DELETE) ─
  // Forms with data-method="DELETE" or "PUT" will
  // inject a hidden _method field automatically.
  document.querySelectorAll('form[data-method]').forEach(form => {
    const method = form.getAttribute('data-method').toUpperCase();
    if (['PUT', 'PATCH', 'DELETE'].includes(method)) {
      const input = document.createElement('input');
      input.type  = 'hidden';
      input.name  = '_method';
      input.value = method;
      form.appendChild(input);
      form.method = 'POST';
    }
  });

});
