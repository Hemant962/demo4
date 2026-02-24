import { useState } from 'react';
import { mockDB, saveDB } from '../../mockDB';

export function BurnoutPage({ user }: { user:any }) {
  const [form,setForm]=useState({workHours:8,sleepHours:7,energyLevel:6,motivationLevel:6,breakFrequency:'sometimes',screenTime:6}); const [result,setResult]=useState<any>(null); const [loading,setLoading]=useState(false);

  const compute=()=>{
    setLoading(true);
    setTimeout(()=>{
      const {workHours,sleepHours,energyLevel,motivationLevel,breakFrequency}=form;
      const bm:Record<string,number>={never:1,rarely:0.7,sometimes:0.4,often:0.1,always:0};
      const ex=Math.min(1,Math.max(0,workHours-8)*0.07+Math.max(0,7-sleepHours)*0.1+(10-energyLevel)*0.05);
      const cy=Math.min(1,(10-motivationLevel)*0.07+(bm[breakFrequency]||0.4)*0.5);
      const ef=Math.min(1,(10-motivationLevel)/10);
      const overall=ex*0.4+cy*0.35+ef*0.25;
      const risk=overall>0.75?'CRITICAL':overall>0.55?'HIGH':overall>0.35?'MEDIUM':'LOW';
      const recs=[];
      if(ex>0.5)recs.push('Reduce working hours and prioritize recovery sleep');
      if(cy>0.5)recs.push('Schedule regular breaks and enforce work-life boundaries');
      if(ef>0.5)recs.push('Consider peer support, coaching, or counseling');
      if(!recs.length)recs.push("You're doing great! Maintain your healthy balance.");
      const r={exhaustionScore:ex,cynicalismScore:cy,reducedEfficacyScore:ef,overallBurnoutScore:overall,burnoutRisk:risk,recommendations:recs};
      mockDB.fusionScores.push({userId:user.id,type:'burnout',...r,timestamp:new Date().toISOString()}); saveDB(); setResult(r); setLoading(false);
    },800);
  };

  const Sl=({k,label,min,max,unit=''}:{k:keyof typeof form,label:string,min:number,max:number,unit?:string})=>(
    <div><div className='flex justify-between text-sm mb-1'><label className='font-medium text-gray-700'>{label}</label><span className='text-purple-600 font-semibold'>{form[k]}{unit}</span></div>
    <input type='range' min={min} max={max} value={form[k] as number} onChange={e=>setForm(f=>({...f,[k]:+e.target.value}))} className='w-full accent-purple-600' /></div>
  );

  return (
    <div className='p-4 md:p-6 max-w-4xl mx-auto'>
      <div className='flex items-center space-x-3 mb-6'><span className='text-3xl'>🔥</span><div><h1 className='text-2xl font-bold text-gray-800'>Burnout Detection</h1><p className='text-gray-500 text-sm'>Maslach-inspired workplace burnout assessment</p></div></div>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        <div className='glass-card rounded-2xl p-5 space-y-4'>
          <Sl k='workHours' label='Daily Work Hours' min={4} max={16} unit='h' />
          <Sl k='sleepHours' label='Sleep Hours / Night' min={3} max={10} unit='h' />
          <Sl k='energyLevel' label='Energy Level' min={1} max={10} unit='/10' />
          <Sl k='motivationLevel' label='Motivation Level' min={1} max={10} unit='/10' />
          <Sl k='screenTime' label='Screen Time' min={1} max={16} unit='h' />
          <div><p className='text-sm font-medium text-gray-700 mb-2'>Break Frequency</p><div className='flex flex-wrap gap-2'>{['never','rarely','sometimes','often','always'].map(v=><button key={v} onClick={()=>setForm(f=>({...f,breakFrequency:v}))} className={`px-3 py-1.5 rounded-full text-xs border-2 transition capitalize ${form.breakFrequency===v?'gradient-bg text-white border-transparent':'border-gray-200 text-gray-600 hover:border-purple-300'}`}>{v}</button>)}</div></div>
          <button onClick={compute} disabled={loading} className='w-full py-3 gradient-bg text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 text-sm'>{loading?'⏳ Analyzing...':'🔥 Analyze Burnout Risk'}</button>
        </div>
        <div>
          {result ? (
            <div className='glass-card border-2 rounded-2xl p-6 space-y-4 animate-fade'>
              <div className='text-center'><p className='text-4xl'>{result.burnoutRisk==='LOW'?'✅':result.burnoutRisk==='MEDIUM'?'⚠️':result.burnoutRisk==='HIGH'?'🔥':'🚨'}</p><p className='text-2xl font-bold mt-1'>{result.burnoutRisk} Burnout Risk</p><p className='text-sm mt-0.5'>Score: {(result.overallBurnoutScore*100).toFixed(0)}%</p></div>
              <div className='grid grid-cols-3 gap-2 text-center'>
                {[['Exhaustion',result.exhaustionScore],['Cynicism',result.cynicalismScore],['Low Efficacy',result.reducedEfficacyScore]].map(([l,v]:any)=>(
                  <div key={l} className='bg-white/60 rounded-xl p-3'><p className='text-xs text-gray-500'>{l}</p><p className='font-bold text-gray-800'>{(v*100).toFixed(0)}%</p></div>
                ))}
              </div>
              <div><p className='font-semibold text-sm mb-2'>Recommendations</p><ul className='space-y-1'>{result.recommendations.map((r:string,i:number)=><li key={i} className='text-sm'>• {r}</li>)}</ul></div>
            </div>
          ) : <div className='glass-card rounded-2xl h-full flex items-center justify-center text-center p-8'><div><p className='text-5xl mb-3 animate-float'>🔥</p><p className='text-gray-400 text-sm'>Fill in your details and analyze burnout risk</p></div></div>}
        </div>
      </div>
    </div>
  );
}
