import random

EMOTIONS=['happy','sad','angry','fearful','disgusted','surprised','neutral']

def analyze_facial(data:dict)->dict:
    emotion=data.get('emotion',random.choice(EMOTIONS))
    confidence=float(data.get('confidence',0.6+random.random()*0.35))
    scores={e:random.uniform(0.02,0.15) for e in EMOTIONS}
    scores[emotion]=confidence
    total=sum(scores.values())
    scores={k:round(v/total,3) for k,v in scores.items()}
    return {'emotion':emotion,'confidence':round(confidence,3),'emotionScores':scores,'gazeStability':round(0.5+random.random()*0.5,3),'blinkRate':round(12+random.random()*15,1),'microExpressionCount':random.randint(0,3),'modelVersion':'facial_v2.0'}
