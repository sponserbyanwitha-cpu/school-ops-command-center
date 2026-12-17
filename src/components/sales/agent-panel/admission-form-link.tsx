import { useState } from "react";
import { Copy, Link2, Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { admissionFormUrl } from "./demo-data";

export function AdmissionFormLink({ agentName, phone = "", email = "" }: { agentName: string; phone?: string; email?: string }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [notice, setNotice] = useState("");
  const message = `Please complete the Skill AI admission form: ${url}`;
  return <>
    <Button size="sm" variant="outline" aria-label={`Send admission form — ${agentName}`} onClick={(event) => {
      event.stopPropagation(); setUrl(admissionFormUrl(window.location.origin)); setNotice(""); setOpen(true);
    }}><Link2 className="size-4" />Send form</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent onClick={event => event.stopPropagation()} className="max-w-lg">
        <DialogHeader><DialogTitle>Skill AI admission form</DialogTitle><DialogDescription>{agentName}</DialogDescription></DialogHeader>
        <Input aria-label="Admission form link" value={url} readOnly onFocus={event => event.target.select()} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={async () => {
            try { await navigator.clipboard.writeText(url); setNotice("Link copied."); }
            catch { setNotice("Select and copy the link above."); }
          }}><Copy className="size-4" />Copy link</Button>
          <Button variant="outline" asChild><a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Skill AI admission form")}&body=${encodeURIComponent(message)}`}><Mail className="size-4" />Email</a></Button>
          <Button variant="outline" asChild><a href={`https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon className="size-4" />WhatsApp</a></Button>
          <Button variant="ghost" asChild><a href={url} target="_blank" rel="noopener noreferrer">Open form</a></Button>
        </div>
        {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      </DialogContent>
    </Dialog>
  </>;
}