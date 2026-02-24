RECS={'LOW':'Keep up your wellness routine. Consider journaling today.','MEDIUM':'Take a short break. Try a 5-minute breathing exercise.','HIGH':'We recommend speaking with a counselor. Use coping resources below.','CRITICAL':'Please reach out to a mental health professional immediately. iCall: 9152987821'}
NEG=['sad','angry','anxious','stressed','fearful','disgusted']

def fuse_modalities(payload:dict)->dict:
    W={'facial':0.35,'audio':0.25,'text':0.25,'behavioral':0.15}
    score=0; totalW=0; mScores={}; reasons=[]
    f=payload.get('facial'); a=payload.get('audio'); t=payload.get('text'); b=payload.get('behavioral')
    if f: s=(f['confidence'] if f['emotion'] in NEG else 1-f['confidence']); score+=s*W['facial']; totalW+=W['facial']; mScores['facial']=s
    if a: s=(a.get('stress',0.3)+(a['confidence'] if a['emotion'] in NEG else 0))/2; score+=s*W['audio']; totalW+=W['audio']; mScores['audio']=s
    if t:
        sS=(1-t.get('sentiment',0))/2; dS=min(len(t.get('distortions',[]))*0.25,1); s=(sS+dS)/2
        score+=s*W['text']; totalW+=W['text']; mScores['text']=s
        if t.get('distortions'): reasons.append(f"Cognitive distortions: {', '.join(t['distortions'][:3])}")
    if b: s=1-(b.get('sleepScore',0.5)+b.get('routineScore',0.5))/2; score+=s*W['behavioral']; totalW+=W['behavioral']; mScores['behavioral']=s
    fs=round(score/totalW,3) if totalW else 0
    risk='CRITICAL' if fs>=0.85 else 'HIGH' if fs>=0.65 else 'MEDIUM' if fs>=0.40 else 'LOW'
    return {'fusedScore':fs,'riskLevel':risk,'modalityScores':mScores,'reasons':reasons,'recommendation':RECS.get(risk,RECS['LOW']),'confidence':round(min(0.95,0.5+totalW*0.5),3),'modelVersion':'fusion_v2.0'}
