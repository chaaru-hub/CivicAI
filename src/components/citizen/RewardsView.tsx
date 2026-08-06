import React from 'react';
import { useApp } from '../../context/AppContext';
import { Award, Trophy, Sparkles, Shield, Gift, CheckCircle, TrendingUp } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RewardsView: React.FC = () => {
  const { user, leaderboard, showToast } = useApp();

  const handleRedeem = (perkName: string, cost: number) => {
    if (user.rewardPoints >= cost) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      showToast(`Successfully redeemed '${perkName}'! Voucher sent to ${user.email}`, 'success');
    } else {
      showToast(`Insufficient points! You need ${cost - user.rewardPoints} more Civic Points.`, 'warning');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 text-white shadow-xl shadow-amber-500/10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 rounded-full text-xs font-bold backdrop-blur-md">
            <Trophy className="w-3.5 h-3.5" />
            <span>Civic Rewards & Gamification Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">Your Civic Impact & Reputation</h1>
          <p className="text-xs sm:text-sm text-amber-100 max-w-xl leading-relaxed">
            Earn Civic Points for reporting hazards, verifying repairs, and maintaining a high community trust score.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-center shrink-0 min-w-[200px]">
          <p className="text-xs font-bold text-amber-100 uppercase">Available Points</p>
          <p className="text-3xl font-extrabold text-white mt-1">{user.rewardPoints} PTS</p>
          <p className="text-[10px] text-white/80 mt-1">{user.badge}</p>
        </div>
      </div>

      {/* Trust Score & Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <Shield className="w-10 h-10 text-blue-500 mx-auto mb-3" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Citizen Trust Score</h3>
          <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-2">{user.trustScore} / 100</p>
          <p className="text-xs text-slate-500 mt-2">Verified by AI accuracy & community ratings</p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Current Rank</h3>
          <p className="text-3xl font-extrabold text-amber-500 mt-2">#2 in Ward 4</p>
          <p className="text-xs text-slate-500 mt-2">18 Total Issues Reported</p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
          <Award className="w-10 h-10 text-teal-500 mx-auto mb-3" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Badges Unlocked</h3>
          <p className="text-3xl font-extrabold text-teal-500 mt-2">5 Badges</p>
          <p className="text-xs text-slate-500 mt-2">Pothole Hunter, Clean City Guardian</p>
        </div>
      </div>

      {/* Redeemable Municipal Perks */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <Gift className="w-4 h-4 text-amber-500" />
          <span>Redeem Municipal Perks & Transit Discounts</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: '100% Free Metro Transit Pass (7 Days)', cost: 500, desc: 'Unlimited rides on Smart City Metro Rail.' },
            { name: '15% Discount on Annual Property Tax', cost: 1000, desc: 'Direct municipal tax rebate coupon.' },
            { name: 'EV Charging Station 50 kWh Voucher', cost: 300, desc: 'Valid at all city fast-charging hubs.' }
          ].map((perk, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  {perk.cost} POINTS
                </span>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-2 leading-snug">{perk.name}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{perk.desc}</p>
              </div>

              <button
                onClick={() => handleRedeem(perk.name, perk.cost)}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs shadow-md transition-colors"
              >
                Redeem Perk
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Top Ward Contributors Leaderboard</span>
        </h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {leaderboard.map((item) => (
            <div key={item.rank} className="py-3 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-[10px] ${
                    item.rank === 1
                      ? 'bg-amber-400 text-slate-950'
                      : item.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : 'bg-amber-700 text-white'
                  }`}
                >
                  #{item.rank}
                </span>
                <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                  <p className="text-[10px] text-slate-400">{item.badge} • {item.ward}</p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-extrabold text-blue-600 dark:text-blue-400">{item.points} PTS</p>
                <p className="text-[10px] text-slate-400">{item.reportsCount} Reports</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
