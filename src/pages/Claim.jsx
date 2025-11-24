import React from 'react';
import { storage, msg, toast } from '../storage';

function useQuery(){ return new URLSearchParams(location.search); }

export default function Claim(){
  const [ref,setRef]=React.useState('');
  const [code,setCode]=React.useState('');
  const [result,setResult]=React.useState(null);

  React.useEffect(()=>{
    const q = useQuery();
    const p = q.get('post');
    if(p) setRef(p);           
  },[]);

  const submit=(e)=>{
    e.preventDefault();
    const posts = storage.get('posts', []);
    const target = posts.find(p => p.id===ref.trim() || p.ref===ref.trim());
    if(!target){ setResult({ok:false, msg:'ไม่พบโพสต์อ้างอิงนี้'}); return; }
    if(target.type!=='found'){ setResult({ok:false, msg:'โพสต์นี้ไม่ใช่รายการเจอของ'}); return; }
    if(!code.trim()){ toast(msg('answer_required'),'error'); return; }

    const ok = (target.verify?.answer||'').trim().toLowerCase() === code.trim().toLowerCase();
    if(!ok){ setResult({ok:false, msg:msg('verify_failed')}); toast(msg('verify_failed'),'error'); return; }
    target.status='claimed';
    target.claimed={ by:'Unknown', phone:null, at: Date.now() };
    storage.set('posts', posts);
    setResult({ok:true, msg:'ยืนยันสำเร็จ ปิดเคสเรียบร้อย'});
  };

  return (
    <div className="page">
      <h2>ยืนยันรับคืน (สำหรับโพสต์ “เจอของ”)</h2>
      <form className="form" onSubmit={submit}>
        <input className="input" placeholder="รหัสอ้างอิง (id หรือ LNF-XXXXXX)" value={ref} onChange={e=>setRef(e.target.value)} />
        <input className="input" placeholder="คำตอบยืนยัน" value={code} onChange={e=>setCode(e.target.value)} />
        <button className="btn">ยืนยัน</button>
      </form>
      {result && <div className={result.ok? 'ok' : 'error'} style={{marginTop:8}}>{result.msg}</div>}
    </div>
  );
}
