import random

def analyze_audio(data:dict)->dict:
    dur=float(data.get('duration',10))
    emotions=['calm','anxious','stressed','angry','neutral','happy']
    dominant=random.choice(emotions)
    return {'emotion':dominant,'confidence':round(0.6+random.random()*0.35,3),'features':{'mfcc':[round(random.random()*100-50,2) for _ in range(13)],'pitch':{'mean':round(150+random.random()*100,1),'std':round(random.random()*30,2)},'energy':round(0.3+random.random()*0.6,3),'speakingRate':round(2.5+random.random()*2,2),'jitter':round(random.random()*0.05,4),'shimmer':round(random.random()*0.1,4)},'arousal':round(random.random(),3),'valence':round(random.random()*2-1,3),'stress':round(random.random(),3),'duration':dur,'modelVersion':'audio_v2.0'}
