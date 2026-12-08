import { useCallback, useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Send, Phone, AlertCircle, Ban } from 'lucide-react';
import { format } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';
interface ChatInterfaceProps { open:boolean; onClose:()=>void; partnerId:string; partnerName:string; partnerSkills:{teach:string[];learn:string[]}; onVideoCall:()=>void; }
export function ChatInterface({open,onClose,partnerId,partnerName,partnerSkills,onVideoCall}:ChatInterfaceProps) {
 const {user}=useAuth();
 const [messages,setMessages]=useState<Tables<'messages'>[]>([]);
 const [newMessage,setNewMessage]=useState('');
 const [loading,setLoading]=useState(true);
 const [sending,setSending]=useState(false);
 const [error,setError]=useState('');
 const [status,setStatus]=useState('Connecting…');
 const [reportOpen,setReportOpen]=useState(false);
 const [reason,setReason]=useState('');
 const [reporting,setReporting]=useState(false);
 const [reportStatus,setReportStatus]=useState('');
 const [blockOpen,setBlockOpen]=useState(false);
 const [blocking,setBlocking]=useState(false);
 const [blockStatus,setBlockStatus]=useState('');
 const scrollRef=useRef<HTMLDivElement>(null);
 const fetchMessages=useCallback(async () => {
  if(!user) return;
  const {data,error}=await supabase.from('messages').select('*').or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`).order('created_at',{ascending:false}).limit(100);
  if(error) {setError('Could not load messages. Check your connection or accepted request.');setLoading(false);return;}
  setMessages((data || []).reverse());setLoading(false);
  const {error:receiptError}=await supabase.from('messages').update({is_read:true}).eq('receiver_id',user.id).eq('sender_id',partnerId).eq('is_read',false);
  if(receiptError) setError('Messages loaded, but read receipts could not be saved.');
 },[user?.id,partnerId]);
 useEffect(() => {
  if(!open || !user) return;
  setMessages([]);setError('');setLoading(true);setNewMessage('');
  void fetchMessages();
  const channel=supabase.channel(`chat-${user.id}-${partnerId}-${Math.random().toString(36).slice(2)}`)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`receiver_id=eq.${user.id}`},payload=>{if(payload.new.sender_id===partnerId) void fetchMessages();})
   .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:`sender_id=eq.${user.id}`},payload=>{if(payload.new.receiver_id===partnerId) setMessages(current=>current.map(m=>m.id===payload.new.id ? {...m,is_read:payload.new.is_read} : m));})
   .subscribe(state=>{setStatus(state==='SUBSCRIBED'?'Connected':'Reconnecting…');if(state==='SUBSCRIBED') void fetchMessages();});
  const fallback=setInterval(()=>void fetchMessages(),15000);
  return ()=>{clearInterval(fallback);void supabase.removeChannel(channel);};
 },[open,user?.id,partnerId,fetchMessages]);
 useEffect(()=>{scrollRef.current?.scrollIntoView({behavior:'auto'});},[messages]);
 const sendMessage=async () => {
  if(!user || sending || !newMessage.trim()) return;
  setSending(true);setError('');
  try {
   const {data,error}=await supabase.from('messages').insert({sender_id:user.id,receiver_id:partnerId,content:newMessage.trim()}).select().single();
   if(error) throw error;
   setMessages(current=>[...current.filter(m=>m.id!==data.id),data].slice(-100));setNewMessage('');
  } catch(err) {setError(err instanceof Error?err.message:'Message not sent. Your draft has been kept.');}
  finally{setSending(false);}
 };
 const blockPartner=async () => {
  if(!user || blocking) return;
  setBlocking(true);setBlockStatus('');
  const {data,error}=await supabase.from('connections').update({status:'blocked'})
   .or(`and(requester_id.eq.${user.id},recipient_id.eq.${partnerId}),and(requester_id.eq.${partnerId},recipient_id.eq.${user.id})`)
   .eq('status','accepted').select('id').maybeSingle();
  setBlocking(false);
  if(error || !data) {setBlockStatus(error?.message || 'Could not block this user. Please retry.');return;}
  setBlockOpen(false);
  onClose();
 };
 const report=async () => {
  if(!user || reason.trim().length<5 || reporting) return;
  setReporting(true);setReportStatus('');
  const {error}=await supabase.from('session_reports').insert({reporter_id:user.id,reported_id:partnerId,session_type:'chat',reason:reason.trim()});
  setReporting(false);
  if(error) setReportStatus('Report could not be sent. Please retry.');else{setReportOpen(false);setReason('');setError('Report submitted.');}
 };
 return <>
 <Dialog open={open} onOpenChange={value=>{if(!value) onClose();}}><DialogContent className="sm:max-w-[600px] h-[min(650px,90dvh)] flex flex-col p-0">
  <DialogHeader className="px-6 pt-5 pr-12 border-b pb-4 shrink-0">
   <DialogTitle className="break-words">{partnerName}</DialogTitle>
   <DialogDescription>Teaching: {partnerSkills.teach.join(', ')} · Learning: {partnerSkills.learn.join(', ')}</DialogDescription>
   <div className="flex items-center gap-2 flex-wrap"><span role="status" className="text-xs text-muted-foreground">{status}</span><Button variant="outline" size="icon" aria-label="Video call availability" title="Video call availability" onClick={onVideoCall}><Phone/></Button><Button variant="outline" size="icon" aria-label="Report user" title="Report user" onClick={()=>setReportOpen(true)}><AlertCircle/></Button><Button variant="outline" size="icon" aria-label="Block user" title="Block user" onClick={()=>{setBlockStatus("");setBlockOpen(true);}}><Ban/></Button></div>
   <p className="text-xs text-muted-foreground">Messages are stored on the service, not end-to-end encrypted. Avoid sensitive information.</p>
  </DialogHeader>
  <ScrollArea className="flex-1 min-h-0 px-6 py-4"><div aria-live="polite" className="space-y-3">
   {loading?<p role="status">Loading messages…</p>:!messages.length?<p className="text-muted-foreground">No messages yet.</p>:messages.map(m=><div key={m.id} className={`flex ${m.sender_id===user?.id?'justify-end':'justify-start'}`}><div className={`max-w-[85%] rounded-lg p-3 ${m.sender_id===user?.id?'bg-accent':'bg-muted'}`}><p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{m.content}</p><p className="text-xs text-muted-foreground mt-1">{m.created_at?format(new Date(m.created_at),'HH:mm'):''}{m.sender_id===user?.id?(m.is_read?' · Read':' · Sent'):''}</p></div></div>)}
   <div ref={scrollRef}/></div></ScrollArea>
  <div className="p-4 border-t shrink-0">{error&&<p role="alert" className="text-sm text-foreground mb-2">{error} <Button variant="link" onClick={()=>void fetchMessages()}>Retry</Button></p>}<form className="flex gap-2" onSubmit={e=>{e.preventDefault();void sendMessage();}}><Input aria-label="Message" maxLength={2000} value={newMessage} onChange={e=>setNewMessage(e.target.value)} disabled={sending||loading} placeholder="Type a message…" className="min-w-0"/><Button type="submit" aria-label="Send message" title="Send message" disabled={sending||loading||!newMessage.trim()}><Send/></Button></form></div>
 </DialogContent></Dialog>
 <Dialog open={blockOpen} onOpenChange={setBlockOpen}><DialogContent><DialogHeader><DialogTitle>Block {partnerName}?</DialogTitle><DialogDescription>Blocking ends this connection and prevents further messages. You can contact support if you need help later.</DialogDescription></DialogHeader>{blockStatus&&<p role="alert" className="text-sm text-destructive">{blockStatus}</p>}<div className="flex justify-end gap-2"><Button variant="outline" onClick={()=>setBlockOpen(false)} disabled={blocking}>Cancel</Button><Button variant="destructive" onClick={()=>void blockPartner()} disabled={blocking}>{blocking?'Blocking…':'Block user'}</Button></div></DialogContent></Dialog>
 <Dialog open={reportOpen} onOpenChange={setReportOpen}><DialogContent><DialogHeader><DialogTitle>Report user</DialogTitle><DialogDescription>Describe the inappropriate behavior. Reports require review by the owner.</DialogDescription></DialogHeader><Input aria-label="Report reason" value={reason} maxLength={1000} onChange={e=>setReason(e.target.value)}/>{reportStatus&&<p role="alert">{reportStatus}</p>}<Button disabled={reporting||reason.trim().length<5} onClick={()=>void report()}>{reporting?'Submitting…':'Submit report'}</Button></DialogContent></Dialog>
 </>;
}
