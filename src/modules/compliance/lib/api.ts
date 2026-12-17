import staticServices from '../data/services.json';
import { store } from './store';
import { dataUrlToBlob, readSmallFile } from './files';
import { confidentialReason, PRIVACY_MESSAGE } from './privacy';
import { addDays, priceQuote, todayISO } from './util';
import type { Assignment, DocumentRow, EventRow, Firm, FirmContact, Invoice, Message, Notification, Profile, Renewal, Service } from './types';
const services = staticServices as Service[];
const one = async <T,>(table: string, where: Record<string,string>) => (await store.select<T>(table,where))[0] ?? null;
export const api = {
  services: () => services,
  service: (id: string) => services.find(s => s.id === id),
  categories: () => [...new Set(services.map(s => s.category))],
  myFirm: (clientId: string) => one<Firm>('firms',{client_id:clientId}),
  contact: (firmId: string) => one<FirmContact>('firm_contacts',{firm_id:firmId}),
  async saveFirm(user: Profile, existing: Firm | null, data: Partial<Firm>, contact: {phone:string;email:string}) {
    const firm = existing ? await store.update<Firm>('firms',existing.id,data) : await store.insert<Firm>('firms',{...data,client_id:user.id,status:'draft'});
    const current = await api.contact(firm.id);
    if (current?.id) await store.update('firm_contacts',current.id,contact); else await store.insert('firm_contacts',{firm_id:firm.id,...contact});
    return firm;
  },
  submitFirm: (firm: Firm) => store.update<Firm>('firms',firm.id,{status:'submitted',submitted_at:new Date().toISOString(),allot_note:null}),
  documents: (where: {firm_id?:string | undefined;assignment_id?:string | undefined}) => store.select<DocumentRow>('documents',where,{col:'created_at',asc:true}),
  async addDocument(user: Profile, firmId: string, file: File, opts: {assignment_id?:string | null | undefined;category:string;kind?:'client'|'deliverable' | undefined}) {
    const data = await readSmallFile(file); if (!data) throw new Error('Choose a file under 350 KB for browser-local storage.');
    return store.insert<DocumentRow>('documents',{firm_id:firmId,assignment_id:opts.assignment_id ?? null,category:opts.category,name:file.name,path:null,data,kind:opts.kind ?? 'client',uploaded_by:user.id});
  },
  async fetchDocument(d: DocumentRow): Promise<string | Blob> { return d.data ? dataUrlToBlob(d.data) : `Sample document: ${d.name}\nThe ZIP does not include the original document bytes.`; },
  assignments: () => store.select<Assignment>('assignments',{}, {col:'created_at',asc:false}),
  assignment: (id:string) => one<Assignment>('assignments',{id,client_id:'u-client'}),
  invoices: () => store.select<Invoice>('invoices'),
  invoice: (id:string) => one<Invoice>('invoices',{assignment_id:id}),
  events: (id:string) => store.select<EventRow>('events',{assignment_id:id},{col:'created_at',asc:true}),
  allRenewals: () => store.select<Renewal>('firm_renewals'),
  async createAssignment(user: Profile, firm: Firm, svc: Service, answers: Record<string,string>, files: Record<string,File>) {
    if (firm.status !== 'active') throw new Error('Service requests open once a CA is allotted.');
    const all = await api.assignments(); const max = Math.max(2000,...all.map(a => Number(a.ref.replace(/\D/g,'')) || 0));
    for (const file of Object.values(files)) if (file.size > 350_000) throw new Error('Choose files under 350 KB for browser-local storage.');
    const a = await store.insert<Assignment>('assignments',{ref:`SR-${max+1}`,firm_id:firm.id,client_id:user.id,vendor_id:firm.vendor_id ?? null,service_id:svc.id,title:svc.name,answers,status:'submitted',checklist:svc.steps.map(label => ({label,done:false,done_at:null})),ai:null,quote_amount:svc.base_fee,due_date:addDays(todayISO(),svc.sla_days),completed_at:null});
    const q = priceQuote(svc.base_fee,15);
    await store.insert('invoices',{assignment_id:a.id,amount:q.amount,gst_amount:q.gst,total:q.total,commission_pct:15,status:'sent',payment_ref:null,paid_at:null});
    for (const [category,file] of Object.entries(files)) await api.addDocument(user,firm.id,file,{assignment_id:a.id,category});
    await store.insert('events',{assignment_id:a.id,actor_name:'Client',kind:'status',note:'Service request saved in this browser'});
    return a;
  },
  async approveWork(user:Profile,a:Assignment) { if(a.status !== 'review') throw new Error('Work is not ready for approval.'); const updated=await store.update<Assignment>('assignments',a.id,{status:'completed',completed_at:new Date().toISOString()}); await store.insert('events',{assignment_id:a.id,actor_name:user.full_name,kind:'status',note:'Work approved'}); return updated; },
  messages: (id:string) => store.select<Message>('messages',{assignment_id:id},{col:'created_at',asc:true}),
  async sendMessage(user:Profile,a:Assignment,body:string) { const text=body.trim(); if(!text) return; const reason=confidentialReason(text); if(reason) throw new Error(PRIVACY_MESSAGE(reason)); await store.insert('messages',{assignment_id:a.id,sender_id:user.id,sender_role:'client',body:text}); },
  notifications: (id:string) => store.select<Notification>('notifications',{user_id:id},{col:'created_at',asc:false}),
  clearNotification: (id:string) => store.remove('notifications',id),
  async clearAll(ids:string[]) { for(const id of ids) await store.remove('notifications',id); },
};
