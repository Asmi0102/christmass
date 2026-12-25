import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';

// ⭐ CHANGE YOUR PHOTO: replace public/images/asmita.jpg (keep the same name)
const PHOTO='/images/asmita.jpg';

function Countdown(){
  const [now,set]=useState(new Date());
  useEffect(()=>{const t=setInterval(()=>set(new Date()),1000);return()=>clearInterval(t)},[]);
  if(now.getMonth()===11&&now.getDate()===25)return <p className="count">🎉 It's Christmas Day! 🎉</p>;
  let next=new Date(now.getFullYear(),11,25); if(now>next)next.setFullYear(now.getFullYear()+1);
  const s=Math.floor((next-now)/1000);
  return <p className="count">{Math.floor(s/86400)}d {Math.floor(s/3600)%24}h {Math.floor(s/60)%60}m {s%60}s to Christmas</p>;
}
export default function Home(){
  return <>
    <div className="sleigh" aria-hidden="true">🦌🦌🦌🛷🎅✨</div>
    <section className="hero">
      <div className="photo"><img src={PHOTO} alt="Asmita in a Santa hat"/></div>
      <div>
        <h1>MERRY CHRISTMAS 🎄</h1>
        <p className="lead">May Your Day Be Filled With Magic, Love & Surprises!</p>
        <p className="sign">With Love, Asmita ❤️</p>
        <Countdown/>
        <Link className="btn" to="/gifts">Enter Wonderland ✨</Link>
      </div>
    </section>
    <div className="scene" aria-hidden="true"><span>🎄</span><span>🎁</span><span>🎄</span><span>⛄</span><span>🎄</span><span>🎁</span><span>🎄</span></div>
  </>;
}
