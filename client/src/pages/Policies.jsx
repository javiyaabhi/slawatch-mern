import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api/client';
import { ErrorNotice, Loading, PageHeading, SuccessNotice } from '../components/UI';
const explanations = {critical:'Service unavailable or severely disrupted',high:'Major service degradation',medium:'Standard user impact',low:'Minor inconvenience or improvement'};
export default function Policies(){
  const [policies,setPolicies]=useState(null);const [history,setHistory]=useState([]);const [error,setError]=useState('');const [success,setSuccess]=useState('');const [busy,setBusy]=useState('');
  async function loadPolicies() {
    const [p, h] = await Promise.all([api('/policies'), api('/policies/history')]);
    setPolicies(p.policies);
    setHistory(h.changes);
  }
  useEffect(() => { loadPolicies().catch(e => setError(e.message)); }, []);
  async function save(priority, hours) {
    setBusy(priority); setError(''); setSuccess('');
    try {
      const res = await api(`/policies/${priority}`, { method: 'PATCH', body: { targetHours: Number(hours) } });
      await loadPolicies();
      setSuccess(res.changed ? `${priority} SLA target updated to ${hours}h.` : `${priority} SLA target is already ${hours}h.`);
    } catch (e) { setError(e.message); } finally { setBusy(''); }
  }
  return <><PageHeading eyebrow="SERVICE STANDARDS" title="SLA policies" description="Set the resolution targets used when new tickets are created."/><ErrorNotice error={error}/><SuccessNotice message={success}/><section className="panel policies-panel"><div className="policies-head"><span>PRIORITY</span><span>BUSINESS CONTEXT</span><span>RESOLUTION TARGET</span></div>{!policies?<Loading/>:policies.map(p=><div className="policy-row" key={p.priority}><div className="policy-name"><span className={`priority-indicator ${p.priority}`}/><strong>{p.priority[0].toUpperCase()+p.priority.slice(1)}</strong></div><p>{explanations[p.priority]}</p><form className="policy-edit" onSubmit={e=>{e.preventDefault();save(p.priority,p.targetHours);}}><input aria-label={`${p.priority} SLA hours`} type="number" min="1" max="720" step="1" required value={p.targetHours} onChange={e=>setPolicies(v=>v.map(x=>x.priority===p.priority?{...x,targetHours:e.target.value}:x))}/><span>hours</span><button className="btn btn-secondary btn-small" disabled={busy===p.priority} type="submit"><Save size={15}/> Save</button></form></div>)}</section><section className="panel table-panel" aria-label="SLA policy change history"><div className="panel-heading table-heading"><div><div className="eyebrow">GOVERNANCE / AUDIT</div><h2>Recent policy changes</h2><p>Only completed changes appear here. The most recent 30 changes are shown.</p></div></div><div className="table-scroll"><table><thead><tr><th>Changed</th><th>Priority</th><th>Previous</th><th>New target</th><th>By</th></tr></thead><tbody>{history.length ? history.map(row=><tr key={row._id}><td>{new Date(row.createdAt).toLocaleString()}</td><td>{row.priority}</td><td>{row.previousHours}h</td><td><strong>{row.newHours}h</strong></td><td>{row.actorId?.name || 'Unknown user'}</td></tr>) : <tr><td colSpan="5">No policy changes have been recorded.</td></tr>}</tbody></table></div></section><div className="report-disclosure"><strong>Important: policy versioning</strong><p>Changes apply to tickets created after the policy is saved. Existing tickets keep their original SLA target and deadline, ensuring past reports remain consistent. SLA hours are continuous elapsed hours, not working hours.</p></div></>;
}
