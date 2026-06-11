import ConfidenceMeter from './ConfidenceMeter';

function formatBudget(budget) {
  if (!budget) return '—';
  if (budget >= 10000000) return `₹${(budget / 10000000).toFixed(2)} Cr`;
  return `₹${(budget / 100000).toFixed(1)} L`;
}

function ProfileRow({ label, value }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-white/5 last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-white text-sm font-medium text-right max-w-[60%] capitalize">{value}</span>
    </div>
  );
}

export default function ProfileCard({ profile, customerType, confidence, confidenceMessage }) {
  if (!profile) return null;

  return (
    <div className="sticky top-6 space-y-4">
      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-lg">
            👤
          </div>
          <div>
            <h3 className="font-semibold text-white">Your Profile</h3>
            <p className="text-xs text-blue-400">{customerType}</p>
          </div>
        </div>

        <ProfileRow label="Budget" value={formatBudget(profile.budget)} />
        <ProfileRow label="Family Size" value={`${profile.familySize} members`} />
        <ProfileRow label="Fuel Preference" value={profile.fuelType} />
        <ProfileRow label="Driving Pattern" value={profile.usage} />
        <ProfileRow
          label="Daily Distance"
          value={profile.dailyDrivingDistance ? `${profile.dailyDrivingDistance} km` : '—'}
        />
        <ProfileRow
          label="Priorities"
          value={profile.priorities?.length ? profile.priorities.join(', ') : 'Balanced'}
        />
        {profile.brandPreferences?.length > 0 && (
          <ProfileRow label="Brand Preference" value={profile.brandPreferences.join(', ')} />
        )}
      </div>

      <ConfidenceMeter score={confidence.score} message={confidenceMessage} />
    </div>
  );
}
