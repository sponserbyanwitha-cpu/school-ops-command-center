// @ts-nocheck — imported from another project with looser type settings
import { useState } from 'react';
import { Copy, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAdmissions } from './context';
import { ROLES } from './model';

export function RoleSwitcher() { const { role, setRole } = useAdmissions(); return <select aria-label="Sales workspace role" className="h-9 rounded-md border border-border bg-card px-2 text-xs max-w-full" value={role} onChange={e => { const selected = ROLES.find(r=>r===e.target.value); if(selected) setRole(selected); }}>{ROLES.map(r=><option key={r}>{r}</option>)}</select>; }

export function SendApplication({lead}:{lead:{id:string;name:string;email:string;phone:string}}) { const [link,setLink]=useState(''); const url=()=>`${window.location.origin}/skill-ai/apply?${new URLSearchParams({lead:lead.id,name:lead.name,email:lead.email,mobile:lead.phone})}`; return <div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" onClick={()=>{const value=url();setLink(value);window.location.href=`mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent('Skill AI application form')}&body=${encodeURIComponent(`Hello ${lead.name},\nPlease complete your Skill AI application: ${value}`)}`}}><Send className="size-3.5"/>Send Application Form</Button><Button variant="ghost" size="icon" aria-label={`Copy application link for ${lead.name}`} onClick={async()=>{const value=url();setLink(value);try{await navigator.clipboard.writeText(value);toast.success('Application link copied.');}catch{toast.error('Copy the application link shown below.');}}}><Copy className="size-4"/></Button>{link&&<a className="text-primary text-xs break-all" href={link}>Application link</a>}</div>; }
