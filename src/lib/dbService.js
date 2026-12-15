import { supabase } from './supabaseClient';

// ============================================================================
// 1. OPERASI PESANAN MERCHANDISE (merch_orders)
// ============================================================================

export async function saveMerchOrderDB(order) {
  if (!supabase) return null;

  const payload = {
    order_ref: order.orderRef,
    receipt_no: order.receiptNo,
    fpx_txn_id: order.fpxTxnId || '',
    bank: order.bank || 'FPX',
    buyer_name: order.billing?.fullName || '',
    buyer_email: order.billing?.email || '',
    buyer_phone: order.billing?.phone || '',
    shipping_address: order.billing?.address || '',
    items: order.items || [],
    subtotal: Number(order.subtotal || 0),
    tax: Number(order.tax || 0),
    shipping: Number(order.shipping || 0),
    total: Number(order.total || 0),
    shipped: Boolean(order.shipped),
    paid_at: order.paidAt || new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('merch_orders')
    .upsert([payload], { onConflict: 'order_ref' })
    .select();

  if (error) {
    console.error('[Supabase] Ralat menyimpan merch order:', error.message);
    return null;
  }
  return data?.[0] || null;
}

export async function fetchMerchOrdersDB() {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('merch_orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Ralat mengambil merch orders:', error.message);
    return null;
  }

  return data.map((row) => ({
    orderRef: row.order_ref,
    receiptNo: row.receipt_no,
    fpxTxnId: row.fpx_txn_id,
    paidAt: row.paid_at,
    bank: row.bank,
    items: row.items || [],
    subtotal: Number(row.subtotal),
    tax: Number(row.tax),
    shipping: Number(row.shipping),
    total: Number(row.total),
    billing: {
      fullName: row.buyer_name,
      email: row.buyer_email,
      phone: row.buyer_phone,
      address: row.shipping_address,
    },
    shipped: Boolean(row.shipped),
  }));
}

export async function toggleMerchShippedDB(orderRef, shippedStatus) {
  if (!supabase) return false;

  const { error } = await supabase
    .from('merch_orders')
    .update({ shipped: shippedStatus })
    .eq('order_ref', orderRef);

  if (error) {
    console.error('[Supabase] Ralat kemas kini status penghantaran:', error.message);
    return false;
  }
  return true;
}

// ============================================================================
// 2. OPERASI PENDAFTARAN PESERTA LARIAN (registrations)
// ============================================================================

export async function saveRegistrationDB(runner) {
  if (!supabase) return null;

  const payload = {
    reg_id: runner.regId || runner.id || runner.bib || `PFR-${Date.now().toString().slice(-6)}`,
    full_name: runner.fullName || runner.name || '',
    ic_passport: runner.icNumber || runner.ic || runner.icPassport || '',
    email: runner.email || '',
    phone: runner.phone || '',
    gender: runner.gender || 'Male',
    age: Number.isFinite(Number(runner.age)) && Number(runner.age) > 0 ? Number(runner.age) : null,
    nationality: runner.nationality || 'Malaysian',
    category: runner.category || '10KM',
    tshirt_size: runner.tshirtSize || runner.size || 'M',
    emergency_name: runner.emergencyName || '',
    emergency_phone: runner.emergencyPhone || '',
    emergency_relation: runner.emergencyRelation || '',
    medical_conditions: runner.medicalConditions || 'None',
    amount: Number(runner.amount || runner.price || 0),
    payment_status: runner.paymentStatus || 'Paid',
    fpx_txn_id: runner.fpxTxnId || '',
    bank_name: runner.bank || 'FPX',
    checked_in: Boolean(runner.checkedIn),
    registered_at: runner.registeredAt || new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('registrations')
    .upsert([payload], { onConflict: 'reg_id' })
    .select();

  // Jika kolum `age` belum ditambah dalam Supabase, simpan semula tanpa `age`
  // supaya pendaftaran lama masih boleh disimpan (setup.sql ada migrasi kolum ini).
  if (error && /age/i.test(error.message || '')) {
    const legacyPayload = { ...payload };
    delete legacyPayload.age;
    const retry = await supabase
      .from('registrations')
      .upsert([legacyPayload], { onConflict: 'reg_id' })
      .select();
    if (!retry.error) return retry.data?.[0] || null;
  }

  if (error) {
    console.error('[Supabase] Ralat menyimpan pendaftaran:', error.message);
    return null;
  }
  return data?.[0] || null;
}

export async function fetchRegistrationsDB() {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('registrations')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Ralat mengambil senarai peserta:', error.message);
    return null;
  }

  return data.map((row) => ({
    id: row.reg_id,
    regId: row.reg_id,
    fullName: row.full_name,
    name: row.full_name,
    ic: row.ic_passport,
    email: row.email,
    phone: row.phone,
    gender: row.gender,
    age: row.age ?? '',
    nationality: row.nationality,
    category: row.category,
    tshirtSize: row.tshirt_size,
    size: row.tshirt_size,
    emergencyName: row.emergency_name,
    emergencyPhone: row.emergency_phone,
    emergencyRelation: row.emergency_relation,
    medicalConditions: row.medical_conditions,
    amount: Number(row.amount),
    paymentStatus: row.payment_status,
    fpxTxnId: row.fpx_txn_id,
    bank: row.bank_name,
    checkedIn: Boolean(row.checked_in),
    registeredAt: row.registered_at,
  }));
}

export async function toggleRegistrationCheckedInDB(regId, checkedIn) {
  if (!supabase) return false;

  const { error } = await supabase
    .from('registrations')
    .update({ checked_in: checkedIn })
    .eq('reg_id', regId);

  if (error) {
    console.error('[Supabase] Ralat kemas kini status kit:', error.message);
    return false;
  }
  return true;
}
