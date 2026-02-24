import numpy as np

def normalize_scores(scores:dict)->dict:
    total=sum(scores.values())
    return {k:v/total for k,v in scores.items()} if total else scores

def smooth_features(features:list,window:int=3)->list:
    if len(features)<window: return features
    return np.convolve(features,np.ones(window)/window,mode='valid').tolist()
