import { useFaceDetection } from '../../hooks/useFaceDetection';
import { mockDB, saveDB } from '../../mockDB';
import { useState } from 'react';

const EMOJI: Record<string,string> = { happy:'😊',sad:'😢',angry:'😠',anxious:'😰',fearful:'😨',surprised:'😲',disgusted:'🤢',neutral:'😐' };

export function EmotionAnalysisPage({ user }: { user:any }) {
  const { isLoading, error, isCameraActive, faceDetected, liveEmotion, videoRef, startCamera, stopCamera } = useFaceDetection();
  const [captured, setCaptured] = useState<any>(null);
  const history = mockDB.emotionAnalysis.filter((e:any)=>e.userId===user.id).slice(-5).reverse();

  const capture = () => {
    if(!liveEmotion) return;
    const r={ userId:user.id, userName:user.name, type:'facial', emotion:liveEmotion.emotion, confidence:liveEmotion.confidence, emotionScores:liveEmotion.expressions, timestamp:new Date().toISOString() };
    mockDB.emotionAnalysis.push(r); saveDB(); setCaptured(r); stopCamera();
  };

  return (
    <div className='p-4 md:p-6 max-w-5xl mx-auto'>
      <div className='flex items-center space-x-3 mb-6'>
        <span className='text-3xl'>🎭</span>
        <div><h1 className='text-2xl font-bold text-gray-800'>Facial Emotion Detection</h1><p className='text-gray-500 text-sm'>Real-time AI analysis of facial expressions</p></div>
      </div>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-5'>
        <div className='glass-card rounded-2xl p-5'>
          <h3 className='font-semibold mb-3 text-gray-700'>Live Camera</h3>
          <div className='relative aspect-video bg-gray-900 rounded-xl overflow-hidden mb-4'>
            <video ref={videoRef} autoPlay playsInline muted className='w-full h-full object-cover mirror' />
            {!isCameraActive && <div className='absolute inset-0 flex items-center justify-center text-gray-400'><div className='text-center'><div className='text-5xl mb-2 animate-float'>📷</div><p className='text-sm'>Camera not active</p></div></div>}
            {faceDetected && <div className='absolute top-3 left-3 bg-green-500/80 text-white text-xs px-3 py-1 rounded-full face-glow'>✓ Face Detected</div>}
            {isCameraActive && liveEmotion && (
              <div className='absolute bottom-3 left-3 right-3 bg-black/50 backdrop-blur-sm rounded-xl p-2 text-white text-center'>
                <span className='text-2xl'>{EMOJI[liveEmotion.emotion]||'😐'}</span>
                <span className='ml-2 text-sm font-bold capitalize'>{liveEmotion.emotion}</span>
                <span className='ml-2 text-xs opacity-70'>{(liveEmotion.confidence*100).toFixed(0)}%</span>
              </div>
            )}
          </div>
          {error && <div className='mb-3 p-3 bg-red-50 text-red-600 text-sm rounded-xl'>{error}</div>}
          {isLoading && <div className='mb-3 p-3 bg-blue-50 text-blue-600 text-sm rounded-xl'>⏳ Loading AI models...</div>}
          <div className='flex space-x-3'>
            <button onClick={isCameraActive?stopCamera:startCamera} className={`flex-1 py-2.5 rounded-xl font-semibold text-white text-sm transition ${isCameraActive?'bg-red-500 hover:bg-red-600':'gradient-bg hover:opacity-90'}`}>
              {isCameraActive?'⏹ Stop':'▶ Start Camera'}
            </button>
            {isCameraActive&&liveEmotion&&<button onClick={capture} className='flex-1 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm'>📸 Capture</button>}
          </div>
        </div>
        <div className='glass-card rounded-2xl p-5'>
          <h3 className='font-semibold mb-3 text-gray-700'>Results</h3>
          {(liveEmotion&&isCameraActive)||captured ? (
            <div className='space-y-4 animate-fade'>
              {captured && <div className='p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm'>✅ Saved to your history!</div>}
              <div className='text-center py-3'>
                <div className='text-7xl mb-2'>{EMOJI[(captured||liveEmotion)?.emotion]||'😐'}</div>
                <h4 className='text-xl font-bold capitalize text-gray-800'>{(captured||liveEmotion)?.emotion}</h4>
                <p className='text-purple-600 font-semibold text-sm'>{((captured||liveEmotion)?.confidence*100).toFixed(1)}% confidence</p>
              </div>
              <div className='space-y-2'>
                {Object.entries((captured?.emotionScores||liveEmotion?.expressions)||{}).sort((a:any,b:any)=>b[1]-a[1]).map(([e,s]:any)=>(
                  <div key={e} className='flex items-center space-x-2'>
                    <span className='text-sm w-5 text-center'>{EMOJI[e]||'😐'}</span>
                    <span className='w-16 text-xs capitalize text-gray-600'>{e}</span>
                    <div className='flex-1 bg-gray-100 rounded-full h-2'><div className='h-2 rounded-full gradient-bg progress-bar' style={{width:`${s*100}%`}} /></div>
                    <span className='text-xs text-gray-500 w-8 text-right'>{(s*100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className='text-center py-12 text-gray-400'><p className='text-5xl mb-3'>📊</p><p className='text-sm'>Start camera to detect emotions</p></div>}
        </div>
      </div>
      {history.length>0 && (
        <div className='mt-5 glass-card rounded-2xl p-5'>
          <h3 className='font-semibold mb-3 text-gray-700'>Recent History</h3>
          <div className='grid grid-cols-2 md:grid-cols-5 gap-2'>
            {history.map((e:any,i:number)=>(
              <div key={i} className='bg-gray-50 rounded-xl p-3 text-center'>
                <p className='text-2xl'>{EMOJI[e.emotion]||'😐'}</p>
                <p className='text-xs font-semibold capitalize mt-1'>{e.emotion}</p>
                <p className='text-xs text-gray-400'>{(e.confidence*100).toFixed(0)}%</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
