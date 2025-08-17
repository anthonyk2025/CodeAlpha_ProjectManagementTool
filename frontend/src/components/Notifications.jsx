import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../api.js'
import { createSocket } from '../socket.js'

export default function Notifications(){
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  useEffect(()=>{
    let mounted = true
    api('/notifications').then(setItems).catch(()=>{})
    const token = localStorage.getItem('token')
    const socket = createSocket(token)
    socket.on('connect', ()=>{
      socket.join?.(`user:${user.id}`) // no-op; only server can join rooms, but we'll keep socket alive
    })
    socket.on('notification', (n)=>{
      if(mounted) setItems(prev=>[n, ...prev])
    })
    return ()=>{ mounted=false; socket.close() }
  }, [user?.id])

  const unread = items.length

  const markAll = async ()=>{
    try{
      await api('/notifications/read', { method:'POST', body: JSON.stringify({ ids: items.map(i=>i._id).filter(Boolean) }) })
      setItems([])
      setOpen(false)
    }catch(e){}
  }

  return (
    <div className="bell" style={{position:'relative'}}>
      <button className="btn" onClick={()=>setOpen(o=>!o)}>🔔</button>
      {unread>0 && <span className="badge">{unread}</span>}
      {open && (
        <div className="card" style={{position:'absolute', right:0, top:42, width:320, zIndex:10}}>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <b>Notifications</b>
            <button className="btn" onClick={markAll}>Mark all read</button>
          </div>
          <div style={{maxHeight:300, overflowY:'auto', marginTop:8}}>
            {items.length===0 && <div style={{color:'#9ca3af'}}>No new notifications</div>}
            {items.map((n,i)=>(
              <div key={i} className="task">
                <div style={{fontSize:14}}>{n.type?.replace('_',' ') || 'Update'}</div>
                {n.title && <div className="kv"><span>Task:</span><b>{n.title}</b></div>}
                {n.text && <div style={{fontSize:12,color:'#9ca3af'}}>{n.text}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
