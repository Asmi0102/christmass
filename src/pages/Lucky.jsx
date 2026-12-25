import {useState,useRef,useEffect} from 'react';
const results=['Someone will surprise you today! 🎁','You will receive unexpected happiness! ❤️','Your Christmas will be full of laughter! 😂','Santa has a special surprise for you! 🎅','You will make an unforgettable memory! ✨','A beautiful friendship moment is coming! 💕'];
const icons=['🎁','❤️','😂','🎅','✨','💕'];
export default function Lucky(){
  const [turn,setTurn]=useState(0),[spin,setSpin]=useState(false),[result,set]=useState(''),timer=useRef();
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  function go(){
    const i=Math.floor(Math.random()*6);
    setSpin(true);set('');
    setTurn(t=>t-(t%360)+1800+(360-(i*60+30)));
    timer.current=setTimeout(()=>{setSpin(false);set(results[i])},4000);
  }
  return <div className="center"><h2>Lucky Christmas Day 🎡</h2>
    <div className="pointer">▼</div>
    <div className="wheel" style={{transform:`rotate(${turn}deg)`}}>{icons.map((x,i)=><span key={i} style={{transform:`rotate(${i*60+30}deg)`}}>{x}</span>)}</div>
    <button className="btn" onClick={go} disabled={spin}>{spin?'Spinning…':'Discover My Christmas Day'}</button>
    {result&&<div className="modal"><div className="pop magic" role="dialog"><h3>{result}</h3><button onClick={()=>set('')}>Close</button></div></div>}
  </div>;
}
