import { useState, useEffect } from 'react';
import { mockDB } from '../../mockDB';

const RISK_C: Record<string,string> = { LOW:'#22c55e', MEDIUM:'#f59e0b', HIGH:'#ef4444', CRITICAL:'#7f1d1d' };
const E_EMOJI: Record<string,string> = { happy:'😊', neutral:'😐', sad:'😢', anxious:'😰', angry:'😠', stressed:'😤' };
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function MoodCalendarPage({ user }: { user:any }) {
  const now = new Date();
  const [month,setMonth]=useState(now.getMonth()); const [year,setYear]=useState(now.getFullYear()); const [moodData,setMoodData]=useState<Record<string,any>>({});
  const [sel,setSel]=useState<any>(null);

  useEffect(()=>{
    const data:Record<string,any>={};
    mockDB.fusionScores.filter((f:any)=>f.userId===user.id).forEach((f:any)=>{
      const d=new Date(f.timestamp||Date.now());
      const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      data[k]={riskLevel:f.riskLevel,score:f.fusedScore,emotion:'neutral'};
    });
    const emots=['happy','neutral','sad','anxious','stressed']; const risks=['LOW','LOW','MEDIUM','HIGH'];
    for(let d=1;d<=28;d++){
      const k=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      if(!data[k]&&Math.random()>0.4) data[k]={riskLevel:risks[Math.floor(Math.random()*risks.length)],score:Math.random()*0.8,emotion:emots[Math.floor(Math.random()*emots.length)]};
    }
    setMoodData(data);
  },[month,year,user.id]);

  const dim=new Date(year,month+1,0).getDate();
  const first=new Date(year,month,1).getDay();
  const prevMonth=()=>{if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1);};
  const nextMonth=()=>{if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1);};

  return (
    <div className='p-4 md:p-6 max-w-4xl mx-auto'>
      <div className='flex items-center justify-between mb-5'>
        <div className='flex items-center space-x-3'><span className='text-3xl'>📅</span><div><h1 className='text-2xl font-bold text-gray-800'>Mood Calendar</h1><p className='text-gray-400 text-sm'>Emotional journey at a glance</p></div></div>
        <div className='flex items-center space-x-2'>
          <button onClick={prevMonth} className='p-2 rounded-xl border border-gray-200 hover:bg-gray-50'>◀</button>
          <span className='font-semibold text-gray-700 text-sm w-32 text-center'>{MONTHS[month]} {year}</span>
          <button onClick={nextMonth} className='p-2 rounded-xl border border-gray-200 hover:bg-gray-50'>▶</button>
        </div>
      </div>
      <div className='glass-card rounded-2xl p-4'>
        <div className='grid grid-cols-7 gap-1 mb-2'>
          {['S','M','T','W','T','F','S'].map((d,i)=><div key={i} className='text-center text-xs font-bold text-gray-400 py-1'>{d}</div>)}
        </div>
        <div className='grid grid-cols-7 gap-1'>
          {Array.from({length:first}).map((_,i)=><div key={`e${i}`} />)}
          {Array.from({length:dim},(_,i)=>i+1).map(day=>{
            const k=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const e=moodData[k]; const isToday=k===`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
            return (
              <button key={day} onClick={()=>setSel(e?{...e,date:k}:null)} className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition ${isToday?'ring-2 ring-purple-500':''} ${e?'cursor-pointer hover:scale-105':'cursor-default opacity-40'}`}
                style={{backgroundColor:e?`${RISK_C[e.riskLevel]}18`:'#f3f4f6',border:e?`2px solid ${RISK_C[e.riskLevel]}`:'2px solid transparent'}}>
                <span className='font-semibold text-gray-700 text-xs md:text-sm'>{day}</span>
                {e&&<span className='text-xs'>{E_EMOJI[e.emotion]||'😐'}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {sel&&<div className='mt-4 glass-card rounded-2xl p-4 flex items-center space-x-4 animate-fade'>
        <span className='text-4xl'>{E_EMOJI[sel.emotion]||'😐'}</span>
        <div><p className='font-bold text-gray-800'>{sel.date}</p><p className='text-sm text-gray-600'>Emotion: <b className='capitalize'>{sel.emotion}</b> · Risk: <b style={{color:RISK_C[sel.riskLevel]}}>{sel.riskLevel}</b> · Score: {((sel.score||0)*100).toFixed(0)}%</p></div>
      </div>}
      <div className='mt-3 flex flex-wrap gap-3'>
        {Object.entries(RISK_C).map(([level,color])=><div key={level} className='flex items-center space-x-1 text-xs'><div className='w-4 h-4 rounded' style={{backgroundColor:color}} /><span className='text-gray-500'>{level}</span></div>)}
      </div>
    </div>
  );
}
