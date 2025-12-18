import React, {useState} from 'react';
import axios from 'axios';
export default function Chat(){
  const [msg,setMsg] = useState('');
  const [history,setHistory] = useState([]);
  async function send(){
    const token = localStorage.getItem('token') || '';
    try{
      const r = await axios.post('http://localhost:4000/chat/message',{message:msg},{headers:{Authorization:'Bearer '+token}});
      setHistory(h=>[...h, {in: msg, out: r.data.reply}]);
      setMsg('');
    }catch(e){ alert('Error: ensure backend & AI service are running'); }
  }
  return (<div className='card chat'><h2>Chat</h2>
    <div className='history'>{history.map((h,i)=>(<div key={i}><b>You:</b> {h.in}<br/><b>Bot:</b> {h.out}</div>))}</div>
    <textarea value={msg} onChange={e=>setMsg(e.target.value)} rows={4} />
    <button onClick={send}>Send</button>
  </div>);
}
