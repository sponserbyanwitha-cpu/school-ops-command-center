import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { ArrowLeft, CheckCircle2, Circle, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '../../nav';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { ChatBox } from '../../components/ChatBox';
import { DocRow, UploadButton } from '../../components/Docs';
import { Empty, PageHead, Pill, Progress, Spinner, useData, useToast } from '../../components/ui';
import { ASSIGN_LABEL, ASSIGN_TONE, clientTimeline, progressOf } from '../../lib/workflow';
import { fmtDate, inr, timeAgo } from '../../lib/util';
export default function AssignmentDetail() {
  const {id}=useParams({from:'/compliance/requests_/$id'});
  const {user}=useAuth(); const toast=useToast(); const [busy,setBusy]=useState(false);
  const {data,loading,reload}=useData(async()=>{const a=await api.assignment(id); if(!a)return null; const [docs,inv,events]=await Promise.all([api.documents({assignment_id:id}),api.invoice(id),api.events(id)]);return {a,docs,inv,events};},[id]);
  if(loading)return <Spinner/>;
  if(!data)return <Empty icon={<Circle/>} title="Request not found" action={<Link to="/compliance/requests" className="btn btn-ghost">Back to requests</Link>}/>;
  const {a,docs,inv,events}=data; const svc=api.service(a.service_id);
  async function run(fn:()=>Promise<unknown>,message:string){setBusy(true);try{await fn();toast(message);await reload();}catch(error){toast((error as Error).message,'bad');}finally{setBusy(false);}}
  return <div><Link to="/compliance/requests" className="row small muted"><ArrowLeft size={16}/> Back to requests</Link>
    <PageHead title={a.title} sub={`${a.ref} · due ${fmtDate(a.due_date)}`} actions={<Pill tone={ASSIGN_TONE[a.status]}>{ASSIGN_LABEL[a.status]}</Pill>}/>
    <div className="request-progress"><div className="row between small"><span>Overall progress</span><b>{progressOf(a)}%</b></div><Progress value={progressOf(a)}/></div>
    <div className="g2"><div className="col"><section className="detail-section"><h3>Tracking</h3>{clientTimeline(a).map((step,i)=><div key={i} className="row tracking-row">{step.done?<CheckCircle2 size={20} className="text-success"/>:<Circle size={20}/>}<span>{step.label}</span></div>)}{a.status==='review'&&<Button disabled={busy} onClick={()=>run(()=>api.approveWork(user,a),'Work approved')}>Approve work</Button>}</section>
    <section className="detail-section"><h3>Your outputs</h3>{docs.filter(d=>d.kind==='deliverable').map(d=><DocRow key={d.id} d={d}/>)}{!docs.some(d=>d.kind==='deliverable')&&<p className="small muted">Completion documents will appear here.</p>}</section>
    <section className="detail-section"><div className="row between wrap"><h3>Uploaded documents</h3>{a.status!=='completed'&&<UploadButton label="Add document" busy={busy} onFile={file=>run(()=>api.addDocument(user,a.firm_id,file,{assignment_id:id,category:'Extra document'}),'Document saved')}/>}</div>{docs.filter(d=>d.kind==='client').map(d=><DocRow key={d.id} d={d}/>)}</section>
    <section className="detail-section"><h3>Request details</h3>{svc?.form_fields.filter(f=>f.type!=='file').map(f=><div key={f.key} className="profile-row"><span className="muted">{f.label}</span><span>{a.answers[f.key]||'Not provided'}</span></div>)}</section></div>
    <div className="col">{inv&&<div className="card col"><div className="row between"><h3>Invoice</h3><Pill tone={inv.status==='paid'?'ok':'warn'}>{inv.status==='paid'?'Paid':'Payment due'}</Pill></div><div className="row between"><span>Service fee</span><span>{inr(inv.amount)}</span></div><div className="row between"><span>GST 18%</span><span>{inr(inv.gst_amount)}</span></div><div className="row between"><b>Total</b><b>{inr(inv.total)}</b></div>{inv.status!=='paid'&&<><Button disabled><CreditCard size={16}/> Payment unavailable</Button><p className="hint">Live payments are not connected.</p></>}</div>}
    <ChatBox a={a}/><section className="detail-section"><h3>Activity</h3>{[...events].reverse().map(e=><p key={e.id} className="small"><span className="muted">{timeAgo(e.created_at)}</span> · {e.note}</p>)}</section></div></div></div>;
}
