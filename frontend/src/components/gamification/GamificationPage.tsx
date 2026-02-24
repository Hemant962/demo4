import { useState, useEffect } from 'react';
import { mockDB, saveDB } from '../../mockDB';

const BADGES=[{id:'first',name:'First Step',desc:'First analysis',icon:'🌱',earned:true},{id:'streak7',name:'Week Warrior',desc:'7-day streak',icon:'🔥',earned:true},{id:'explorer',name:'Explorer',desc:'Used all modalities',icon:'🗺️',earned:false},{id:'streak30',name:'Monthly Master',desc:'30-day streak',icon:'⚡',earned:false},{id:'zen',name:'Zen Master',desc:'LOW risk 7 days',icon:'🧘',earned:false},{id:'aware',name:'Self-Aware',desc:'Completed PHQ-9',icon:'📝',earned:false}];

export function GamificationPage({ user }: { user:any }) {
  const [profile,setProfile]=useState({points:0,level:1,streak:0,lastCheckIn:''}); const [checkedIn,setCheckedIn]=useState(false);

  useEffect(()=>{
    const g=mockDB.gamification[user.id]||{points:0,level:1,streak:0,lastCheckIn:''};
    const sessions=mockDB.fusionScores.filter((f:any)=>f.userId===user.id).length;
    g.points=Math.max(g.points,sessions*10); g.level=Math.floor(g.points/100)+1;
    setProfile(g);
    setCheckedIn(g.lastCheckIn===new Date().toDateString());
  },[user.id]);

  const checkIn=()=>{
    const today=new Date().toDateString();
    const yest=new Date(Date.now()-86400000).toDateString();
    const newStreak=profile.lastCheckIn===yest?profile.streak+1:1;
    const newProfile={...profile,points:profile.points+15,streak:newStreak,lastCheckIn:today,level:Math.floor((profile.points+15)/100)+1};
    mockDB.gamification[user.id]=newProfile; saveDB(); setProfile(newProfile); setCheckedIn(true);
  };

  const prog=(profile.points%100);

  return (
    <div className='p-4 md:p-6 max-w-4xl mx-auto space-y-5'>
      <div className='flex items-center space-x-3'><span className='text-3xl'>🎮</span><div><h1 className='text-2xl font-bold text-gray-800'>Wellness Journey</h1><p className='text-gray-500 text-sm'>Mental health improvement through positive reinforcement</p></div></div>
      <div className='gradient-bg rounded-2xl p-6 text-white animate-fade'>
        <div className='flex justify-between items-start flex-wrap gap-3'>
          <div><p className='text-purple-200 text-sm'>Level {profile.level} Explorer</p><p className='text-4xl font-bold'>{profile.points}</p><p className='text-purple-200 text-sm'>total points</p></div>
          <div className='text-right'><p className='text-purple-200 text-xs'>Daily Streak</p><p className='text-2xl font-bold'>{profile.streak} 🔥</p></div>
        </div>
        <div className='mt-4'><div className='flex justify-between text-xs text-purple-200 mb-1'><span>Lv {profile.level}</span><span>{100-prog} pts to Lv {profile.level+1}</span></div><div className='h-3 bg-purple-800 rounded-full overflow-hidden'><div className='h-3 bg-white rounded-full transition-all duration-700' style={{width:`${prog}%`}} /></div></div>
        {!checkedIn&&<button onClick={checkIn} className='mt-4 w-full py-2.5 bg-white text-purple-600 rounded-xl font-semibold text-sm hover:bg-purple-50'>✅ Daily Check-In (+15 pts)</button>}
        {checkedIn&&<p className='mt-3 text-center text-purple-200 text-sm'>✅ You have checked in today!</p>}
      </div>
      <div className='glass-card rounded-2xl p-5'>
        <h3 className='font-semibold mb-4 text-gray-700'>Achievement Badges</h3>
        <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
          {BADGES.map(b=>(
            <div key={b.id} className={`rounded-xl p-4 text-center border-2 transition ${b.earned?'border-purple-300 bg-purple-50':'border-gray-200 bg-gray-50 opacity-60'}`}>
              <p className='text-3xl'>{b.icon}</p><p className={`font-semibold text-sm mt-1 ${b.earned?'text-purple-700':'text-gray-500'}`}>{b.name}</p><p className='text-xs text-gray-500 mt-0.5'>{b.desc}</p>{!b.earned&&<p className='text-xs text-gray-400 mt-1'>🔒 Locked</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
