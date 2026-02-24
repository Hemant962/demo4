import { useState, useRef } from 'react';
import { AIEngine } from '../../AIEngine';
import { mockDB, saveDB } from '../../mockDB';

export function AudioAnalysisPage({ user }: { user:any }) {
  const [recording,setRecording]=useState(false); const [result,setResult]=useState<any>(null); const [seconds,setSeconds]=useState(0); const [processing,setProcessing]=useState(false);
  const timerRef=useRef<any>(null); const startRef=useRef<number>(0);
  const EMOJI: Record<string,string>={ calm:'😌',anxious:'😰',stressed:'😤',angry:'😠',neutral:'😐',happy:'😊' };

  const start=async()=>{
    try{
      await navigator.mediaDevices.getUserMedia({audio:true});
      startRef.current=Date.now(); setSeconds(0); setRecording(true); setResult(null);
      timerRef.current=setInterval(()=>setSeconds(s=>{if(s>=30){stop();return s;}return s+1;}),1000);
    }catch{alert('Microphone permission required');}
  };

  const stop=()=>{
    clearInterval(timerRef.current); setRecording(false); setProcessing(true);
    const dur=(Date.now()-startRef.current)/1000;
    setTimeout(()=>{
      const r=AIEngine.analyzeAudio(dur);
      mockDB.audioAnalysis.push({userId:user.id,...r,timestamp:new Date().toISOString()}); saveDB(); setResult(r); setProcessing(false);
    },1200);
  };

  return (
    <div className='p-4 md:p-6 max-w-5xl mx-auto'>
      <div className='flex items-center space-x-3 mb-6'>
        <span className='text-3xl'>🎙️</span>
        <div><h1 className='text-2xl font-bold text-gray-800'>Audio Emotion Analysis</h1><p className='text-gray-500 text-sm'>Voice stress, pitch & prosody analysis</p></div>
      </div>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        <div className='glass-card rounded-2xl p-5 text-center'>
          <div className={`w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center text-5xl transition-all duration-300 ${recording?'gradient-bg text-white shadow-lg shadow-purple-300':'bg-gray-100'}`}>
            {recording?'🔴':'🎙️'}
          </div>
          <p className='text-3xl font-mono font-bold text-gray-700 mb-2'>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</p>
          <p className='text-gray-400 text-sm mb-6'>{recording?'Recording...':'Ready to record (max 30s)'}</p>
          <button onClick={recording?stop:start} disabled={processing} className={`px-8 py-3 rounded-xl font-semibold text-white text-sm transition ${recording?'bg-red-500 hover:bg-red-600':'gradient-bg hover:opacity-90'} disabled:opacity-50`}>
            {processing?'⏳ Processing...':(recording?'⏹ Stop Recording':'🎙️ Start Recording')}
          </button>
          <p className='mt-4 text-xs text-gray-400'>Speak naturally for 10–30 seconds for best results</p>
        </div>
        <div className='glass-card rounded-2xl p-5'>
          {result ? (
            <div className='space-y-4 animate-fade'>
              <div className='text-center py-3 bg-blue-50 rounded-xl'>
                <p className='text-5xl mb-1'>{EMOJI[result.emotion]||'😐'}</p>
                <p className='font-bold text-lg capitalize'>{result.emotion}</p>
                <p className='text-blue-600 text-sm'>{(result.confidence*100).toFixed(0)}% confidence</p>
              </div>
              {[['Stress Level',result.stress,'red'],['Energy',result.features.energy,'green'],['Arousal',result.arousal,'yellow']].map(([l,v,c]:any)=>(
                <div key={l}>
                  <div className='flex justify-between text-xs mb-1'><span className='text-gray-600'>{l}</span><span className='font-semibold'>{(v*100).toFixed(0)}%</span></div>
                  <div className='h-2.5 bg-gray-100 rounded-full overflow-hidden'><div className={`h-2.5 rounded-full bg-${c}-400 progress-bar`} style={{width:`${v*100}%`}} /></div>
                </div>
              ))}
              <div className='grid grid-cols-2 gap-3 mt-2'>
                {[['🎵 Pitch (Hz)',result.features.pitch.mean.toFixed(0)],['🗣️ Speed',result.features.speakingRate.toFixed(1)+' syl/s'],['⚡ Duration',result.duration.toFixed(1)+'s'],['📊 Valence',result.valence.toFixed(2)]].map(([l,v]:any)=>(
                  <div key={l} className='bg-gray-50 rounded-xl p-3'><p className='text-xs text-gray-500'>{l}</p><p className='font-semibold text-gray-800 mt-0.5'>{v}</p></div>
                ))}
              </div>
            </div>
          ) : <div className='text-center py-12 text-gray-400'><p className='text-5xl mb-3'>🎵</p><p className='text-sm'>Record your voice to analyze emotions</p></div>}
        </div>
      </div>
    </div>
  );
}
