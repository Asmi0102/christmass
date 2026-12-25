// One reusable page for Gifts, Wishlist, Wish Wall and Secret Santa.
import {useState} from 'react';
import {useSearchParams,useNavigate} from 'react-router-dom';
import {Heart} from 'lucide-react';
import {useItems,save,remove,like,shrink,me,shared} from '../store';

const config={
 gifts:{key:'gifts',h:'Gift Corner 🎁',name:'Your name',title:'Gift name',text:'Gift description',photo:'Gift photo',btn:'Add gift'},
 wishlist:{key:'wishlist',h:'Christmas Wishlist ❤️',name:'Your name',title:'Gift you want',text:'Why you want it',photo:'Picture of the gift',btn:'Add to wishlist'},
 wishes:{key:'wishes',h:'Christmas Wish Wall 💌',name:'Your name',text:'Your Christmas wish',photo:'Photo (optional)',btn:'Post wish'},
 santa:{key:'santas',h:'Become a Secret Santa 🎅',name:'Your name',friend:'Friend to surprise (pick or type)',title:'Gift you will give',text:'Your Christmas message',photo:'Santa profile picture',btn:'Become their Santa'}};

export default function Board({type}){
  const c=config[type],[params]=useSearchParams(),go=useNavigate();
  const blank={name:'',friend:params.get('friend')||'',title:params.get('gift')||'',text:'',image:''};
  const [form,set]=useState(blank),[msg,setMsg]=useState(''),[view,setView]=useState(null),[busy,setBusy]=useState(false),[magic,setMagic]=useState(false),[q,setQ]=useState('');
  const [items,error]=useItems(c.key),[w]=useItems('wishlist'),[g]=useItems('gifts');
  const friends=[...new Set([...w,...g].map(x=>x.name))];
  const field=k=>({value:form[k]||'',onChange:e=>set({...form,[k]:e.target.value})});

  async function photo(e){
    const f=e.target.files[0]; if(!f)return;
    try{const image=await shrink(f);set(x=>({...x,image}));setMsg('')}catch{setMsg('That file could not be read. Choose a JPG or PNG.')}
  }
  async function submit(e){
    e.preventDefault();
    const missing=['name','friend','title','text'].find(k=>c[k]&&!form[k]?.trim());
    if(missing)return setMsg('Please fill in: '+c[missing]);
    if(c.friend&&form.name.trim().toLowerCase()===form.friend.trim().toLowerCase())return setMsg("You can't be your own Santa. Pick a friend.");
    if(['gifts','wishlist'].includes(type)&&!form.image)return setMsg('Please add a photo.');
    setBusy(true);
    try{await save(c.key,form);set(blank);e.target.reset();setMsg('Saved ✨');if(c.friend){setMagic(true);setTimeout(()=>setMagic(false),2500)}}
    catch{setMsg('Could not save. Check your connection, storage space or Firebase rules.')}
    setBusy(false);
  }
  async function del(id){if(confirm('Delete this?')){try{await remove(c.key,id);setView(null)}catch{setMsg('Could not delete.')}}}
  // Santa picks are only shown to the person who made them.
  const shown=items.filter(x=>(!c.friend||x.owner===me)&&[x.name,x.title,x.text,x.friend].join(' ').toLowerCase().includes(q.toLowerCase()));

  return <>
    <h2>{c.h}</h2>
    <form className="glass" onSubmit={submit} noValidate>
      <input placeholder={c.name} maxLength="40" {...field('name')}/>
      {c.friend&&<><input list="friends" placeholder={c.friend} maxLength="40" {...field('friend')}/><datalist id="friends">{friends.map(f=><option key={f} value={f}/>)}</datalist></>}
      {c.title&&<input placeholder={c.title} maxLength="80" {...field('title')}/>}
      <textarea placeholder={c.text} maxLength="500" {...field('text')}/>
      <label>{c.photo}<input type="file" accept="image/*" onChange={photo}/></label>
      {form.image&&<img className="preview" src={form.image} alt="Preview"/>}
      <button className="btn" disabled={busy}>{busy?'Saving…':form.id?'Save changes':c.btn}</button>
      {form.id&&<button type="button" onClick={()=>set(blank)}>Cancel edit</button>}
      <p role="status">{msg||error}</p>
    </form>
    {c.friend&&<h3>Your secret picks</h3>}
    <input className="search" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/>
    {!shown.length&&<p className="center">Nothing here yet. Add the first one above.</p>}
    <div className="grid">{shown.map(x=><article className="glass" key={x.id}>
      {x.image&&<img src={x.image} alt={x.title||'Photo from '+x.name} loading="lazy"/>}
      <h3>{x.title||x.name}</h3>
      <p>{c.friend?'For '+x.friend:'By '+x.name}</p>
      {type==='wishes'&&<p>{x.text}</p>}
      <div className="row">
        {type!=='wishes'&&<button onClick={()=>setView(x)}>Open</button>}
        {type==='wishes'&&<button aria-pressed={x.likes?.includes(me)} onClick={()=>like(x).catch(()=>setMsg('Could not like.'))}><Heart size={16} fill={x.likes?.includes(me)?'currentColor':'none'}/> {x.likes?.length||0}</button>}
        {type==='wishlist'&&<button onClick={()=>go(`/santa?friend=${encodeURIComponent(x.name)}&gift=${encodeURIComponent(x.title)}`)}>Surprise them 🎅</button>}
        {(x.owner===me||(!shared&&!x.owner))&&<><button onClick={()=>{set(x);scrollTo({top:0,behavior:'smooth'})}}>Edit</button><button onClick={()=>del(x.id)}>Delete</button></>}
      </div>
    </article>)}</div>
    {view&&<div className="modal" onClick={()=>setView(null)}><div className="pop" onClick={e=>e.stopPropagation()}>
      {view.image&&<img src={view.image} alt=""/>}<h3>{view.title}</h3><p>{view.text}</p><p>{view.friend?'For '+view.friend:'From '+view.name}</p><button onClick={()=>setView(null)}>Close</button></div></div>}
    {magic&&<div className="modal"><div className="pop magic"><span>🎅✨🎁</span><h3>You're a Secret Santa!</h3></div></div>}
  </>;
}
