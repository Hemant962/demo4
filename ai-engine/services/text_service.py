EMOTIONS = {'happy':['happy','joy','great','wonderful','love','grateful'],'sad':['sad','depressed','hopeless','empty','grief'],'anxious':['anxious','worried','nervous','panic','fear'],'angry':['angry','furious','frustrated','rage','hate'],'neutral':['okay','fine','normal','alright']}
DISTORTIONS = {'catastrophizing':['worst','disaster','ruined'],'mind_reading':['they hate me','everyone knows'],'overgeneralization':['always','never','no one'],'black_white':['perfect','complete failure'],'should_statements':['should','must','have to']}
CRISIS = ['kill myself','want to die','end my life','suicidal','no reason to live']

def analyze_text(text:str)->dict:
    if not text: return {'error':'Empty text'}
    lower=text.lower(); words=lower.split()
    scores={e:sum(0.3 for kw in kws if kw in lower) for e,kws in EMOTIONS.items()}
    scores['neutral']=scores.get('neutral',0)+0.2
    total=sum(scores.values()) or 1
    scores={k:min(v/total,1) for k,v in scores.items()}
    dominant=max(scores,key=scores.get)
    distortions=[d for d,kws in DISTORTIONS.items() if any(kw in lower for kw in kws)]
    pos=['good','great','happy','love','wonderful']; neg=['bad','terrible','awful','hate','horrible']
    sentiment=sum(0.2 for w in words if w in pos)-sum(0.2 for w in words if w in neg)
    sentiment=max(-1,min(1,sentiment))
    return {'emotion':dominant,'confidence':min(0.99,scores[dominant]+0.3),'emotionScores':scores,'sentiment':sentiment,'distortions':distortions,'wordCount':len(words),'riskIndicators':{'suicidalIdeation':any(k in lower for k in CRISIS),'selfHarm':'hurt myself' in lower or 'self harm' in lower},'modelVersion':'text_v2.0'}
