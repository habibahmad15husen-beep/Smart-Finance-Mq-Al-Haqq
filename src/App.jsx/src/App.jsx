
async function loadData() {
  setError('');

  const categoriesPromise = supabase
    .from('finance_categories')
    .select('id, name, transaction_type, is_recurring')
    .eq('institution_id', selected)
    .eq('active', true)
    .order('name');

  // Mengambil seluruh transaksi secara bertahap.
  async function fetchAllTransactions() {
    const pageSize = 1000;
    let from = 0;
    const allRows = [];

    while (true) {
      const { data, error } = await supabase
        .from('finance_transactions')
        .select('*')
        .eq('institution_id', selected)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false })
        .range(from, from + pageSize - 1);

      if (error) return { data: null, error };

      const rows = data || [];
      allRows.push(...rows);

      if (rows.length < pageSize) break;
      from += pageSize;
    }

    return { data: allRows, error: null };
  }

  const [cat, trx] = await Promise.all([
    categoriesPromise,
    fetchAllTransactions()
  ]);

  if (cat.error) {
    setError('Kategori: ' + cat.error.message);
  } else {
    setCategories(cat.data || []);
  }

  if (trx.error) {
    setError('Transaksi: ' + trx.error.message);
  } else {
    setTransactions(trx.data || []);
  }
}
