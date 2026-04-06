import { useState, useMemo } from "react";

const COLORS = ['#1a56db','#0f6e56','#993c1d','#993556','#185fa5','#854f0b'];
const STATUS_NEXT = { 'Pending': 'In Transit', 'In Transit': 'Delivered', 'Delivered': 'Delivered', 'Cancelled': 'Cancelled' };
const INITIAL_DELIVERIES = [
  {id:1,name:'Aishu',product:'AC',status:'Delivered',date:'2026-12-02'},
  {id:2,name:'Ravi Kumar',product:'Fridge',status:'In Transit',date:'2026-03-28'},
  {id:3,name:'Meera Singh',product:'Washing Machine',status:'Pending',date:'2026-04-01'},
  {id:4,name:'Arjun Das',product:'Microwave',status:'Delivered',date:'2026-03-25'},
  {id:5,name:'Priya Nair',product:'TV',status:'Pending',date:'2026-04-02'},
  {id:6,name:'Sanjay Rao',product:'Laptop',status:'In Transit',date:'2026-03-30'},
  {id:7,name:'Neha Gupta',product:'AC',status:'Cancelled',date:'2026-03-22'},
  {id:8,name:'Vikram Joshi',product:'Water Purifier',status:'Delivered',date:'2026-03-20'},
  {id:9,name:'Anjali Patel',product:'Dishwasher',status:'Pending',date:'2026-04-03'},
  {id:10,name:'Kiran Reddy',product:'Blender',status:'In Transit',date:'2026-03-29'},
  {id:11,name:'Aishu',product:'AC',status:'Pending',date:'2026-12-02'},
  {id:12,name:'Deepa Menon',product:'Air Purifier',status:'Delivered',date:'2026-03-18'},
];
const PER_PAGE = 8;

function initials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}
function avatarColor(name) {
  let h = 0;
  for (let c of name) h = (h * 31 + c.charCodeAt(0)) % COLORS.length;
  return COLORS[h];
}
function statusStyle(s) {
  if (s === 'Delivered') return { background: '#eaf3de', color: '#3b6d11' };
  if (s === 'Pending')   return { background: '#faeeda', color: '#854f0b' };
  if (s === 'In Transit') return { background: '#e6f1fb', color: '#185fa5' };
  return { background: '#fcebeb', color: '#a32d2d' };
}

const styles = {
  dash: { padding: '1.5rem', fontFamily: 'system-ui, sans-serif', maxWidth: 1100, margin: '0 auto' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 },
  brandIcon: { width: 40, height: 40, background: '#1a56db', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 },
  brandTitle: { fontSize: 20, fontWeight: 500, margin: 0, color: '#111' },
  brandSub: { fontSize: 12, color: '#888', margin: 0 },
  dateBadge: { fontSize: 13, color: '#888', background: '#f4f4f4', padding: '6px 12px', borderRadius: 8, border: '0.5px solid #e0e0e0' },
  metrics: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: '1.5rem' },
  metric: { background: '#f9f9f9', borderRadius: 8, padding: '14px 16px' },
  metricLabel: { fontSize: 12, color: '#888', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 },
  metricDot: { width: 8, height: 8, borderRadius: '50%' },
  metricValue: { fontSize: 26, fontWeight: 500, color: '#111', lineHeight: 1 },
  metricSub: { fontSize: 11, color: '#aaa', marginTop: 4 },
  panel: { background: '#fff', border: '0.5px solid #e0e0e0', borderRadius: 12, overflow: 'hidden' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '0.5px solid #e0e0e0', flexWrap: 'wrap', gap: 10 },
  panelTitle: { fontSize: 14, fontWeight: 500, color: '#111' },
  controls: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  searchWrap: { position: 'relative' },
  searchInput: { padding: '7px 10px 7px 30px', fontSize: 13, border: '0.5px solid #ccc', borderRadius: 8, background: '#f9f9f9', color: '#111', width: 180 },
  filterBtn: (active) => ({
    padding: '6px 12px', fontSize: 12, border: '0.5px solid #ccc', borderRadius: 8,
    background: active ? '#1a56db' : '#f4f4f4', color: active ? '#fff' : '#666',
    cursor: 'pointer', fontWeight: active ? 500 : 400
  }),
  addBtn: { padding: '7px 14px', fontSize: 12, background: '#1a56db', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 500 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { fontSize: 11, fontWeight: 500, color: '#888', textAlign: 'left', padding: '10px 18px', background: '#f9f9f9', borderBottom: '0.5px solid #e0e0e0', textTransform: 'uppercase', letterSpacing: '0.03em' },
  td: { padding: '12px 18px', fontSize: 13, color: '#111', verticalAlign: 'middle', borderBottom: '0.5px solid #f0f0f0' },
  avatar: (name) => ({ width: 28, height: 28, borderRadius: '50%', background: avatarColor(name) + '22', color: avatarColor(name), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 500, marginRight: 8, flexShrink: 0 }),
  productBadge: { fontSize: 12, background: '#f4f4f4', border: '0.5px solid #e0e0e0', padding: '3px 8px', borderRadius: 20, color: '#666' },
  statusBadge: (s) => ({ ...statusStyle(s), fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }),
  statusDot: (s) => ({ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }),
  actionsCell: { display: 'flex', gap: 6 },
  nextBtn: { padding: '5px 10px', fontSize: 11, borderRadius: 8, cursor: 'pointer', fontWeight: 500, border: '0.5px solid #1a56db', color: '#1a56db', background: 'transparent' },
  delBtn: { padding: '5px 10px', fontSize: 11, borderRadius: 8, cursor: 'pointer', fontWeight: 500, border: '0.5px solid #ccc', color: '#888', background: 'transparent' },
  formRow: { display: 'flex', gap: 8, padding: '14px 18px', borderTop: '0.5px solid #e0e0e0', flexWrap: 'wrap', alignItems: 'flex-end' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 4 },
  formLabel: { fontSize: 11, color: '#888' },
  formInput: { padding: '7px 10px', fontSize: 13, border: '0.5px solid #ccc', borderRadius: 8, background: '#f9f9f9', color: '#111' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: '0.5px solid #e0e0e0' },
  pageInfo: { fontSize: 12, color: '#888' },
  pageBtn: (active) => ({ width: 28, height: 28, borderRadius: 8, border: '0.5px solid #ccc', background: active ? '#1a56db' : '#f4f4f4', color: active ? '#fff' : '#888', cursor: 'pointer', fontSize: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }),
};

export default function DeliveryDashboard() {
  const [deliveries, setDeliveries] = useState(INITIAL_DELIVERIES);
  const [nextId, setNextId] = useState(13);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ name: '', product: '', date: new Date().toISOString().slice(0, 10) });

  const filtered = useMemo(() => deliveries.filter(d =>
    (filter === 'All' || d.status === filter) &&
    (search === '' || d.name.toLowerCase().includes(search.toLowerCase()) || d.product.toLowerCase().includes(search.toLowerCase()))
  ), [deliveries, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const counts = {
    total: deliveries.length,
    delivered: deliveries.filter(d => d.status === 'Delivered').length,
    pending: deliveries.filter(d => d.status === 'Pending').length,
    transit: deliveries.filter(d => d.status === 'In Transit').length,
  };

  function advance(id) {
    setDeliveries(prev => prev.map(d => d.id === id ? { ...d, status: STATUS_NEXT[d.status] } : d));
  }

  function remove(id) {
    if (window.confirm('Remove this delivery?')) {
      setDeliveries(prev => prev.filter(d => d.id !== id));
    }
  }

  function addDelivery() {
    if (!form.name.trim() || !form.product.trim()) {
      alert('Please enter a customer name and product.');
      return;
    }
    setDeliveries(prev => [...prev, { id: nextId, name: form.name.trim(), product: form.product.trim(), status: 'Pending', date: form.date }]);
    setNextId(n => n + 1);
    setForm(f => ({ ...f, name: '', product: '' }));
  }

  function handleFilterChange(f) { setFilter(f); setPage(1); }
  function handleSearch(v) { setSearch(v); setPage(1); }

  return (
    <div style={styles.dash}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={styles.brandIcon}>🚚</div>
          <div>
            <p style={styles.brandTitle}>Delivery Management</p>
            <p style={styles.brandSub}>Track and manage all your deliveries</p>
          </div>
        </div>
        <div style={styles.dateBadge}>April 1, 2026</div>
      </div>

      {/* Metric Cards */}
      <div style={styles.metrics}>
        {[
          { label: 'Total', value: counts.total, sub: 'all deliveries', color: '#1a56db' },
          { label: 'Pending', value: counts.pending, sub: 'awaiting pickup', color: '#ba7517' },
          { label: 'In Transit', value: counts.transit, sub: 'on the way', color: '#185fa5' },
          { label: 'Delivered', value: counts.delivered, sub: 'completed', color: '#3b6d11' },
        ].map(m => (
          <div key={m.label} style={styles.metric}>
            <div style={styles.metricLabel}>
              <span style={{ ...styles.metricDot, background: m.color }} />
              {m.label}
            </div>
            <div style={styles.metricValue}>{m.value}</div>
            <div style={styles.metricSub}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Panel */}
      <div style={styles.panel}>
        {/* Panel Header */}
        <div style={styles.panelHeader}>
          <span style={styles.panelTitle}>
            Deliveries — {filtered.length} record{filtered.length !== 1 ? 's' : ''}
          </span>
          <div style={styles.controls}>
            <div style={styles.searchWrap}>
              <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, opacity: 0.4 }} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="6.5" cy="6.5" r="4" /><path d="M11 11l3 3" />
              </svg>
              <input
                style={styles.searchInput}
                placeholder="Search name or product…"
                value={search}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>
            {['All', 'Pending', 'In Transit', 'Delivered', 'Cancelled'].map(f => (
              <button key={f} style={styles.filterBtn(filter === f)} onClick={() => handleFilterChange(f)}>{f}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <table style={styles.table}>
          <thead>
            <tr>
              {['ID', 'Customer', 'Product', 'Status', 'Date', 'Actions'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr><td colSpan={6} style={{ ...styles.td, textAlign: 'center', color: '#bbb', padding: '2rem' }}>No deliveries found</td></tr>
            ) : pageItems.map(d => (
              <tr key={d.id} style={{ borderBottom: '0.5px solid #f0f0f0' }}>
                <td style={{ ...styles.td, fontSize: 12, color: '#aaa', fontWeight: 500 }}>#{String(d.id).padStart(3, '0')}</td>
                <td style={styles.td}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={styles.avatar(d.name)}>{initials(d.name)}</div>
                    {d.name}
                  </div>
                </td>
                <td style={styles.td}><span style={styles.productBadge}>{d.product}</span></td>
                <td style={styles.td}>
                  <span style={styles.statusBadge(d.status)}>
                    <span style={styles.statusDot(d.status)} />
                    {d.status}
                  </span>
                </td>
                <td style={{ ...styles.td, color: '#888', fontSize: 12 }}>{d.date}</td>
                <td style={styles.td}>
                  <div style={styles.actionsCell}>
                    {d.status !== 'Delivered' && d.status !== 'Cancelled' && (
                      <button style={styles.nextBtn} onClick={() => advance(d.id)}>Advance</button>
                    )}
                    <button style={styles.delBtn} onClick={() => remove(d.id)}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Add Form */}
        <div style={styles.formRow}>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Customer name</label>
            <input style={styles.formInput} placeholder="e.g. Rahul Sharma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Product</label>
            <input style={styles.formInput} placeholder="e.g. Fridge" value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.formLabel}>Delivery date</label>
            <input type="date" style={styles.formInput} value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          </div>
          <button style={styles.addBtn} onClick={addDelivery}>+ Add Delivery</button>
        </div>

        {/* Pagination */}
        <div style={styles.pagination}>
          <span style={styles.pageInfo}>
            Showing {Math.min((safePage - 1) * PER_PAGE + 1, filtered.length)}–{Math.min(safePage * PER_PAGE, filtered.length)} of {filtered.length}
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} style={styles.pageBtn(safePage === i + 1)} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
