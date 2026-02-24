import { mockDB } from '../../mockDB';

const EMOJI: Record<string,string> = { happy:'😊',sad:'😢',angry:'😠',anxious:'😰',fearful:'😨',surprised:'😲',disgusted:'🤢',neutral:'😐',stressed:'😤' };
const RC: Record<string,string> = { LOW:'text-green-600',MEDIUM:'text-yellow-600',HIGH:'text-orange-600',CRITICAL:'text-red-700' };

export function ReportsPage({ user }: { user:any }) {
  const emotions=mockDB.emotionAnalysis.filter((e:any)=>e.userId===user.id);
  const fusion=mockDB.fusionScores.filter((f:any)=>f.userId===user.id);
  const counts=emotions.reduce((acc:any,e:any)=>{acc[e.emotion]=(acc[e.emotion]||0)+1;return acc;},{});
  const lastFusion=fusion[fusion.length-1];

  const exportTxt=()=>{
    const content=`MHMS Mental Health Report\nUser: ${user.name}\nDate: ${new Date().toLocaleDateString()}\n\nSUMMARY\nTotal Analyses: ${emotions.length}\nFusion Sessions: ${fusion.length}\nLatest Risk Level: ${lastFusion?.riskLevel||'N/A'}\nLatest Score: ${((lastFusion?.fusedScore||0)*100).toFixed(0)}%\n\nEMOTION BREAKDOWN\n${Object.entries(counts).map(([k,v])=>`${k}: ${v} times`).join('\n')}\n\nRECOMMENDATION\n${lastFusion?.recommendation||'Keep monitoring'}\n\n⚠️ For research/monitoring only — not a medical diagnosis.`;
    const blob=new Blob([content],{type:'text/plain'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`MHMS_Report_${user.name.replace(' ','_')}.txt`; a.click();
  };

  return (
    <div className='p-4 md:p-6 max-w-4xl mx-auto'>
      <div className='flex items-center justify-between mb-5 flex-wrap gap-3'>
        <div className='flex items-center space-x-3'><span className='text-3xl'>📈</span><div><h1 className='text-2xl font-bold text-gray-800'>My Reports</h1><p className='text-gray-400 text-sm'>Analysis history and insights</p></div></div>
        <button onClick={exportTxt} className='px-4 py-2 gradient-bg text-white rounded-xl text-sm font-semibold'>📄 Export Report</button>
      </div>
      <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-5'>
        {[{l:'Analyses',v:emotions.length},{l:'Fusion Sessions',v:fusion.length},{l:'Latest Risk',v:lastFusion?.riskLevel||'N/A',extra:lastFusion?.riskLevel},{l:'Assessments',v:mockDB.assessments.filter((a:any)=>a.userId===user.id).length}].map(c=>(
          <div key={c.l} className='glass-card rounded-2xl p-4'><p className='text-gray-400 text-xs font-semibold uppercase tracking-wide'>{c.l}</p><p className={`text-xl font-bold mt-1 ${c.extra?RC[c.extra]:'text-purple-600'}`}>{c.v}</p></div>
        ))}
      </div>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        <div className='glass-card rounded-2xl p-5'>
          <h3 className='font-semibold mb-4 text-gray-700'>Emotion Breakdown</h3>
          {Object.entries(counts).length>0 ? (
            <div className='space-y-3'>
              {Object.entries(counts).sort((a:any,b:any)=>b[1]-a[1]).map(([emotion,count]:any)=>(
                <div key={emotion} className='flex items-center space-x-3'>
                  <span className='text-xl'>{EMOJI[emotion]||'😐'}</span>
                  <span className='w-20 text-sm capitalize text-gray-600'>{emotion}</span>
                  <div className='flex-1 bg-gray-100 rounded-full h-3'><div className='h-3 rounded-full gradient-bg progress-bar' style={{width:`${(count/emotions.length)*100}%`}} /></div>
                  <span className='text-sm font-semibold w-6 text-right'>{count}</span>
                </div>
              ))}
            </div>
          ) : <div className='text-center py-8 text-gray-400'><p className='text-3xl mb-2'>📊</p><p className='text-sm'>No data yet</p></div>}
        </div>
        <div className='glass-card rounded-2xl p-5'>
          <h3 className='font-semibold mb-4 text-gray-700'>Session History</h3>
          {fusion.length>0?(
            <div className='space-y-2'>
              {fusion.slice(-8).reverse().map((f:any,i:number)=>(
                <div key={i} className='flex items-center justify-between p-2 bg-gray-50 rounded-xl text-sm'>
                  <span className='text-gray-500 text-xs'>{new Date(f.timestamp||Date.now()).toLocaleDateString()}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold risk-${f.riskLevel}`}>{f.riskLevel}</span>
                  <span className='font-bold text-gray-800'>{((f.fusedScore||0)*100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          ) : <div className='text-center py-8 text-gray-400'><p className='text-3xl mb-2'>🧮</p><p className='text-sm'>No fusion sessions yet</p></div>}
        </div>
      </div>
    </div>
  );
}
