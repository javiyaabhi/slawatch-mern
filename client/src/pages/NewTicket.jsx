import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ErrorNotice, PageHeading } from '../components/UI';

const defaultPolicyMap = { critical: 4, high: 8, medium: 24, low: 72 };
const priorityOrder = ['critical', 'high', 'medium', 'low'];

export default function NewTicket() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [policyHours, setPolicyHours] = useState(defaultPolicyMap);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'software', assignedTo: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api('/policies')
      .then(d => {
        if (!active || !Array.isArray(d.policies)) return;
        const mapped = { ...defaultPolicyMap };
        for (const p of d.policies) mapped[p.priority] = p.targetHours;
        setPolicyHours(mapped);
      })
      .catch(() => {});
    if (user?.role === 'manager') {
      api('/users')
        .then(d => { if (active) setAgents(d.users); })
        .catch(e => { if (active) setError(e.message); });
    }
    return () => { active = false; };
  }, [user]);

  function set(key, value) { setForm(f => ({ ...f, [key]: value })); }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = {
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority,
        ...(user.role === 'manager' ? { assignedTo: form.assignedTo } : {})
      };
      const { ticket } = await api('/tickets', { method: 'POST', body });
      navigate(`/tickets/${ticket._id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Link className="back-link" to="/tickets"><ArrowLeft size={16} /> Ticket register</Link>
    <PageHeading eyebrow="NEW SERVICE REQUEST" title="Create a ticket" description="Record the issue carefully. The SLA deadline is calculated automatically." />
    <div className="form-layout">
      <form className="panel form-panel" onSubmit={submit}>
        <div className="section-head">
          <span>01</span>
          <div>
            <h2>Issue details</h2>
            <p>{user?.role === 'manager' ? 'Direct manager creation. The ticket will be active immediately.' : 'Agent submission. The ticket will be submitted for manager approval.'}</p>
          </div>
        </div>
        <ErrorNotice error={error} />
        {user?.role === 'agent' && (
          <div className="notice notice-info" style={{ marginBottom: 18, padding: '11px 14px', background: '#f0f7f5', border: '1px solid #cbe5dd', borderRadius: 6, fontSize: '0.82rem', color: '#275b4f' }}>
            <strong>Governance workflow:</strong> Tickets raised by support agents are submitted for manager approval before work begins.
          </div>
        )}
        <label htmlFor="title">Ticket title <b>*</b></label>
        <input id="title" required minLength={5} maxLength={150} placeholder="e.g. VPN connection failing for finance team" value={form.title} onChange={e => set('title', e.target.value)} />
        <label htmlFor="description">Description <b>*</b></label>
        <textarea id="description" required minLength={10} maxLength={3000} rows={6} placeholder="What happened, what is affected, and what has already been tried?" value={form.description} onChange={e => set('description', e.target.value)} />
        <div className="form-grid">
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" value={form.category} onChange={e => set('category', e.target.value)}>
              {['software', 'hardware', 'network', 'access', 'other'].map(x => <option value={x} key={x}>{x[0].toUpperCase() + x.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="priority">Priority</label>
            <select id="priority" value={form.priority} onChange={e => set('priority', e.target.value)}>
              {priorityOrder.map(x => <option value={x} key={x}>{x[0].toUpperCase() + x.slice(1)} ({policyHours[x]}h)</option>)}
            </select>
          </div>
        </div>
        {user?.role === 'manager' && <>
          <label htmlFor="assigned">Assign to support agent <b>*</b></label>
          <select id="assigned" required value={form.assignedTo} onChange={e => set('assignedTo', e.target.value)}>
            <option value="">{agents.length ? 'Select an agent' : 'No active agents — add one under Team'}</option>
            {agents.map(u => <option value={u._id} key={u._id}>{u.name} — {u.email}</option>)}
          </select>
        </>}
        <div className="form-actions">
          <Link to="/tickets" className="btn btn-secondary">Cancel</Link>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Creating…' : <>Create ticket <ArrowRight size={17} /></>}
          </button>
        </div>
      </form>
      <aside className="context-panel">
        <div className="eyebrow">HOW SLA IS MEASURED</div>
        <h3>One deadline. No guesswork.</h3>
        <p>Each ticket receives a fixed resolution target based on your organization&apos;s current SLA policy.</p>
        {priorityOrder.map(level => (
          <div className="policy-mini" key={level}>
            <span>{level[0].toUpperCase() + level.slice(1)}</span>
            <strong>{policyHours[level]}h</strong>
          </div>
        ))}
        <small>Each ticket captures the active target at creation; a later priority change recalculates its SLA.</small>
      </aside>
    </div>
  </>;
}
