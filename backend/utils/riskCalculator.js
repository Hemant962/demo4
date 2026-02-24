export function computeFusionRisk({ facial, audio, text, behavioral }) {
  const W = { facial:0.35, audio:0.25, text:0.25, behavioral:0.15 };
  const neg = ['sad','angry','anxious','stressed','fearful','disgusted'];
  let score=0, totalW=0; const mScores={}, reasons=[];
  if(facial){ const s=neg.includes(facial.emotion)?facial.confidence:1-facial.confidence; score+=s*W.facial; totalW+=W.facial; mScores.facial=s; if(s>0.7)reasons.push(`High negative facial affect: ${facial.emotion}`); }
  if(audio){ const s=(audio.stress+(neg.includes(audio.emotion)?audio.confidence:0))/2; score+=s*W.audio; totalW+=W.audio; mScores.audio=s; if(s>0.7)reasons.push('Elevated vocal stress'); }
  if(text){ const sS=(1-text.sentiment)/2,dS=Math.min((text.distortions?.length||0)*0.25,1),s=(sS+dS)/2; score+=s*W.text; totalW+=W.text; mScores.text=s; if(text.distortions?.length)reasons.push(`Distortions: ${text.distortions.join(', ')}`); }
  if(behavioral){ const s=1-(behavioral.sleepScore+behavioral.routineScore)/2; score+=s*W.behavioral; totalW+=W.behavioral; mScores.behavioral=s; if(s>0.6)reasons.push('Poor sleep/routine'); }
  const fusedScore=totalW?score/totalW:0;
  const riskLevel=fusedScore>=0.85?'CRITICAL':fusedScore>=0.65?'HIGH':fusedScore>=0.40?'MEDIUM':'LOW';
  return { fusedScore:+fusedScore.toFixed(3), riskLevel, modalityScores:mScores, reasons };
}
