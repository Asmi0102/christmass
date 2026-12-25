// Data layer. With Firebase keys (see README) data is shared; without them it stays in this browser.
import {useEffect,useState} from 'react';
const env=import.meta.env;
export const shared=!!env.VITE_FIREBASE_PROJECT_ID;
export const me=localStorage.getItem('uid')||Math.random().toString(36).slice(2);
localStorage.setItem('uid',me);

let fb;
const firebase=()=>fb||=Promise.all([import('firebase/app'),import('firebase/firestore')]).then(([a,f])=>({f,db:f.getFirestore(a.initializeApp({
  apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID}))}));

const demo={
 gifts:[{id:'d1',title:'Cosy red scarf',name:'Demo Priya',text:'Hand-knitted and very warm.'}],
 wishlist:[{id:'d2',title:'A mystery novel',name:'Demo Rahul',text:'Anything with a good twist.'}],
 wishes:[{id:'d3',name:'Demo Sara',text:'Merry Christmas, everyone! Cake is on me. 🎂',likes:[]}],
 santas:[]};
const read=k=>JSON.parse(localStorage.getItem(k))||demo[k];
const write=(k,v)=>{localStorage.setItem(k,JSON.stringify(v));dispatchEvent(new Event('data'))};

export function useItems(k){
  const [items,set]=useState(shared?[]:read(k));
  const [error,setError]=useState('');
  useEffect(()=>{
    if(!shared){const f=()=>set(read(k));f();addEventListener('data',f);return()=>removeEventListener('data',f)}
    let stop,gone;
    firebase().then(({f,db})=>{if(gone)return;stop=f.onSnapshot(f.collection(db,k),
      s=>set(s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at)),
      ()=>setError('Could not load shared data. Check your Firestore rules.'))});
    return()=>{gone=true;stop?.()};
  },[k]);
  return [items,error];
}
export async function save(k,item){
  const {id=Date.now().toString(36)+me,...data}=item;
  data.owner??=me; data.at??=Date.now();
  if(shared){const {f,db}=await firebase();return f.setDoc(f.doc(db,k,id),data)}
  const all=read(k);
  write(k,all.some(x=>x.id===id)?all.map(x=>x.id===id?{...data,id}:x):[{...data,id},...all]);
}
export async function remove(k,id){
  if(shared){const {f,db}=await firebase();return f.deleteDoc(f.doc(db,k,id))}
  write(k,read(k).filter(x=>x.id!==id));
}
export async function like(item){
  const had=item.likes?.includes(me);
  if(shared){const {f,db}=await firebase();return f.updateDoc(f.doc(db,'wishes',item.id),{likes:(had?f.arrayRemove:f.arrayUnion)(me)})}
  write('wishes',read('wishes').map(x=>x.id===item.id?{...x,likes:had?x.likes.filter(u=>u!==me):[...(x.likes||[]),me]}:x));
}
// Shrinks photos so they fit in LocalStorage and in a Firestore document.
export const shrink=file=>new Promise((ok,no)=>{
  const img=new Image(),url=URL.createObjectURL(file);
  img.onload=()=>{const s=Math.min(1,700/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.7))};
  img.onerror=()=>no();img.src=url;
});
