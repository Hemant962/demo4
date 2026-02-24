import { useState } from 'react';
import { mockDB, saveDB } from '../../mockDB';

export function PrivacyPage({ user }: { user:any }) {
  const [deleted,setDeleted]=useState(false); const [showConfirm,setShowConfirm]=useState(false);
  const [settings,setSettings]=useState({emailAlerts:true,shareWithClinician:false,anonymizedResearch:false});

  const exportData=()=>{
    const data={exportedAt:new Date().toISOString(),user:{id:user.id,name:user.name,email:user.email},fusionScores:mockDB.fusionScores.filter((f:any)=>f.userId===user.id),emotionAnalyses:mockDB.emotionAnalysis.filter((e:any)=>e.userId===user.id),textAnalyses:mockDB.textAnalysis.filter((t:any)=>t.userId===user.id),audioAnalyses:mockDB.audioAnalysis.filter((a:any)=>a.userId===user.id),behavioralLogs:mockDB.behavioralData.filter((b:any)=>b.userId===user.id),assessments:mockDB.assessments.filter((a:any)=>a.userId===user.id)};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`mhms_export_${user.id}.json`; a.click();
  };

  const deleteAll=()=>{
    ['emotionAnalysis','audioAnalysis','textAnalysis','behavioralData','fusionScores','assessments'].forEach(k=>{(mockDB as any)[k]=(mockDB as any)[k].filter((e:any)=>e.userId!==user.id);});
    saveDB(); setDeleted(true); setShowConfirm(false);
  };

  return (
    <div className='p-4 md:p-6 max-w-3xl mx-auto space-y-5'>
      <div className='flex items-center space-x-3'><span className='text-3xl'>🔐</span><div><h1 className='text-2xl font-bold text-gray-800'>Privacy Control Panel</h1><p className='text-gray-500 text-sm'>You own your data. Control how it is used.</p></div></div>
      <div className='glass-card rounded-2xl p-5 space-y-4'>
        <h3 className='font-semibold text-gray-700'>Data Preferences</h3>
        {[{k:'emailAlerts',l:'Risk Alerts',d:'Receive alerts when your risk level elevates'},{k:'shareWithClinician',l:'Share with Clinician',d:'Allow assigned clinician to view your reports'},{k:'anonymizedResearch',l:'Contribute to Research',d:'Help improve mental health AI (fully anonymized)'}].map(opt=>(
          <div key={opt.k} className='flex items-start justify-between py-3 border-b border-gray-100 last:border-0'>
            <div><p className='font-medium text-sm text-gray-800'>{opt.l}</p><p className='text-xs text-gray-500 mt-0.5'>{opt.d}</p></div>
            <button onClick={()=>setSettings(s=>({...s,[opt.k]:!(s as any)[opt.k]}))} className={`ml-4 w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${(settings as any)[opt.k]?'bg-purple-500':'bg-gray-300'}`}>
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${(settings as any)[opt.k]?'translate-x-6':'translate-x-0.5'}`} />
            </button>
          </div>
        ))}
      </div>
      <div className='glass-card rounded-2xl p-5'>
        <h3 className='font-semibold text-gray-700 mb-2'>📥 Export Your Data</h3>
        <p className='text-gray-500 text-sm mb-3'>Download a complete JSON copy of all your mental health data. GDPR-compliant.</p>
        <button onClick={exportData} className='px-5 py-2 gradient-bg text-white rounded-xl text-sm font-semibold'>Download My Data</button>
      </div>
      {!deleted ? (
        <div className='bg-red-50 border border-red-200 rounded-2xl p-5'>
          <h3 className='font-semibold text-red-800 mb-2'>🗑️ Delete All My Data</h3>
          <p className='text-red-700 text-sm mb-3'>Permanently removes all your analyses, mood data, and session history.</p>
          {!showConfirm ? <button onClick={()=>setShowConfirm(true)} className='px-5 py-2 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600'>Request Deletion</button>
          : <div className='space-y-3'><p className='text-red-800 font-semibold text-sm'>⚠️ This cannot be undone. Are you sure?</p><div className='flex space-x-3'><button onClick={deleteAll} className='px-5 py-2 bg-red-600 text-white rounded-xl text-sm'>Yes, Delete Everything</button><button onClick={()=>setShowConfirm(false)} className='px-5 py-2 border border-red-300 text-red-700 rounded-xl text-sm'>Cancel</button></div></div>}
        </div>
      ) : <div className='bg-green-50 border border-green-200 rounded-2xl p-5 text-center animate-fade'><p className='text-2xl'>✅</p><p className='font-semibold text-green-800 mt-1'>Data Deleted</p></div>}
    </div>
  );
}
