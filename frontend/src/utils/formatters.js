export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatDate(dateVal) {
  if (!dateVal) return '—';
  return new Date(dateVal).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRoleLabel(role) {
  const labels = {
    super_admin: 'Super Admin',
    deputy_director: 'Deputy Director',
    assistant_director: 'Assistant Director',
    field_officer: 'Field Monitoring Officer',
    artisan: 'Artisan / Seller',
    customer: 'Customer',
  };
  return labels[role] || role;
}

export function statusBadgeStyle(status) {
  const map = {
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    paid: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    active_growing: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    submitted: 'bg-blue-100 text-blue-800 border-blue-200',
    under_review: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
    shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    returned_for_correction: 'bg-orange-100 text-orange-800 border-orange-200',
    requires_correction: 'bg-orange-100 text-orange-800 border-orange-200',
    rejected: 'bg-red-100 text-red-800 border-red-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    draft: 'bg-stone-100 text-stone-700 border-stone-200',
  };
  return map[status] || 'bg-stone-100 text-stone-700 border-stone-200';
}
