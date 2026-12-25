import {useState,useRef,useEffect} from 'react';
import {NavLink,Routes,Route,Link} from 'react-router-dom';
import {Music,VolumeX,Menu} from 'lucide-react';
import {shared} from './store';
import Home from './pages/Home';
import Board from './pages/Board';
import Lucky from './pages/Lucky';
import About from './pages/About';

const links=[['/','Home'],['/gifts','Gift Corner'],['/lucky','Lucky Day'],['/santa','Be a Santa'],['/wishlist','Wishlist'],['/wishes','Wish Wall'],['/about','About']];
const flakes=Array.from({length:40},(_,i)=>({left:(i*37)%100+'%',animationDelay:-(i*.7)+'s',animationDuration:7+i%8+'s',fontSize:8+i%14}));
// Jingle Bells (public domain), played with the Web Audio API: no audio file needed.
const tune=[659,659,659,0,659,659,659,0,659,784,523,587,659,0,0,0];

function MusicButton(){
  const [on,set]=useState(false),ctx=useRef();
  useEffect(()=>{
    if(!on)return;
    const a=ctx.current;let i=0;
    const t=setInterval(()=>{const f=tune[i++%tune.length];if(!f)return;
      const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;
      g.gain.setValueAtTime(.08,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.3);
      o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.3)},280);
    return()=>clearInterval(t);
  },[on]);
  return <button className="icon" aria-label={on?'Music off':'Music on'} onClick={()=>{ctx.current||=new AudioContext();ctx.current.resume();set(!on)}}>{on?<Music/>:<VolumeX/>}</button>;
}

export default function App(){
  const [open,setOpen]=useState(false);
  return <>
    <div className="snow" aria-hidden="true">{flakes.map((s,i)=><i key={i} style={s}>❄</i>)}</div>
    <div className="lights" aria-hidden="true">{Array.from({length:30},(_,i)=><b key={i}/>)}</div>
    <header><Link to="/" className="brand">Santa's Secret Wonderland 🎅</Link>
      <MusicButton/><button className="icon burger" aria-label="Menu" onClick={()=>setOpen(!open)}><Menu/></button>
      <nav className={open?'open':''}>{links.map(([to,l])=><NavLink key={to} to={to} onClick={()=>setOpen(false)}>{l}</NavLink>)}</nav>
    </header>
    {!shared&&<p className="notice">Demo mode: what you add is saved only on this device. Friends can't see it until Firebase is set up.</p>}
    <main><Routes>
      <Route path="/" element={<Home/>}/>
      {['gifts','santa','wishlist','wishes'].map(p=><Route key={p} path={'/'+p} element={<Board key={p} type={p}/>}/>)}
      <Route path="/lucky" element={<Lucky/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="*" element={<Home/>}/>
    </Routes></main>
    <footer>With love, Asmita ❤️</footer>
  </>;
}
