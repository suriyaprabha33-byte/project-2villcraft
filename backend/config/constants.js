const ROLES = {
  SUPER_ADMIN: 'super_admin',
  DEPUTY_DIRECTOR: 'deputy_director',
  ASSISTANT_DIRECTOR: 'assistant_director',
  FIELD_OFFICER: 'field_officer',
  ARTISAN: 'artisan',
  CUSTOMER: 'customer',
};

const OFFICER_ROLES = [
  ROLES.DEPUTY_DIRECTOR,
  ROLES.ASSISTANT_DIRECTOR,
  ROLES.FIELD_OFFICER,
];

const CRAFT_CATEGORIES = [
  'Bamboo and cane crafts',
  'Wooden handicrafts',
  'Pottery and clay products',
  'Handloom and textiles',
  'Tribal handicrafts',
  'Terracotta',
  'Palm leaf crafts',
  'Traditional jewellery',
  'Metal crafts',
  'Stone crafts',
  'Handmade decorative products',
  'Other regional handicrafts',
];

const ARTISAN_STATUSES = ['pending', 'approved', 'rejected', 'requires_correction'];

const REPORT_STATUSES = [
  'draft',
  'submitted',
  'under_review',
  'returned_for_correction',
  'approved',
];

const ORDER_STATUSES = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

module.exports = {
  ROLES,
  OFFICER_ROLES,
  CRAFT_CATEGORIES,
  ARTISAN_STATUSES,
  REPORT_STATUSES,
  ORDER_STATUSES,
};
