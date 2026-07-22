import { useState, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Flame,
  Globe,
  Lock,
  Mail,
  Pencil,
  Settings,
  Trophy,
  Zap,
  Coins,
} from 'lucide-react';
import { EmailAuthProvider, reauthenticateWithCredential, updateProfile as updateFirebaseProfile } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import { useStreak } from '@/hooks/useStreak';
import { useHistory } from '@/hooks/useHistory';
import { ProfileAvatar } from '@/components/avatar';
import { AvatarUploader } from '@/components/avatar';
import { AchievementBadge } from '@/components/leaderboard';
import { LEVEL_DEFINITIONS } from '@/lib/levels';
import { countryCodeToFlag } from '@/lib/flags';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/authService';
import { publishSelfToLeaderboard } from '@/services/leaderboardService';
import { auth } from '@/config/firebase';
import { MainLayout } from '@/layouts/MainLayout';

const STREAK_MILESTONES = [
  { days: 7, label: '7-Day Streak', icon: '🔥' },
  { days: 30, label: '30-Day Streak', icon: '⚡' },
  { days: 100, label: '100-Day Streak', icon: '💎' },
];

function formatMemberSince(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const {
    streak,
    totalXP,
    weeklyXP,
    coins,
    level,
    memberSince,
    country,
    dailyXP,
  } = useStreak();
  const { stats } = useHistory();

  const memberSinceDate =
    profile?.createdAt || memberSince || null;

  const [editingName, setEditingName] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.username || '');
  const [nameMessage, setNameMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [emailMessage, setEmailMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [emailLoading, setEmailLoading] = useState(false);

  const [publishing, setPublishing] = useState(false);
  const [publishMessage, setPublishMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSaveName = async () => {
    if (!displayName.trim() || displayName === profile?.username) {
      setEditingName(false);
      return;
    }
    try {
      const updated = await authService.updateName(displayName.trim());
      if (auth.currentUser) await updateFirebaseProfile(auth.currentUser, { displayName: updated.username });
      await refreshProfile();
      setNameMessage({ type: 'success', text: 'Name updated.' });
      setEditingName(false);
    } catch (err) {
      setNameMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update name',
      });
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      setPasswordMessage({ type: 'error', text: 'Fill in both fields.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMessage({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }

    setPasswordLoading(true);
    setPasswordMessage(null);
    try {
      const user = auth.currentUser;
      if (!user?.email) throw new Error('Not authenticated');
      await reauthenticateWithCredential(
        user,
        EmailAuthProvider.credential(user.email, currentPassword)
      );
      await authService.updatePassword(newPassword);

      setPasswordMessage({ type: 'success', text: 'Password updated.' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to change password';
      const text = (errMsg.includes('wrong') || errMsg.includes('invalid'))
        ? 'Current password is incorrect.'
        : errMsg;
      setPasswordMessage({ type: 'error', text });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleChangeEmail = async () => {
    if (!newEmail || newEmail === profile?.email) {
      setEmailMessage(null);
      return;
    }

    setEmailLoading(true);
    setEmailMessage(null);
    try {
      await authService.updateEmail(newEmail.trim());
      await auth.currentUser?.reload();
      await refreshProfile();
      setEmailMessage({ type: 'success', text: 'Email updated.' });
      setNewEmail('');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to change email';
      const text = errMsg.includes('already') ? 'This email is already in use.' : errMsg;
      setEmailMessage({ type: 'error', text });
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePublishLeaderboard = useCallback(async () => {
    setPublishing(true);
    setPublishMessage(null);
    try {
      const ok = await publishSelfToLeaderboard();
      if (ok) {
        await refreshProfile();
        setPublishMessage({ type: 'success', text: 'Profile published to global leaderboard!' });
      } else {
        setPublishMessage({ type: 'error', text: 'Failed to publish. Try again later.' });
      }
    } catch (err) {
      setPublishMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to publish',
      });
    } finally {
      setPublishing(false);
    }
  }, [refreshProfile]);

  const handleAvatarUploaded = useCallback(async (avatarUrl: string) => {
    await authService.updateAvatar(avatarUrl);
    await refreshProfile();
  }, [refreshProfile]);

  const handleAvatarDeleted = useCallback(async () => {
    await authService.deleteAvatar();
    await refreshProfile();
  }, [refreshProfile]);

  const nextMilestone = STREAK_MILESTONES.find((m) => streak < m.days);

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="flex items-center gap-4">
          <NavLink
            to="/"
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </NavLink>
          <div>
            <h1 className="text-3xl font-bold text-gray-100">Profile</h1>
            <p className="text-gray-400 text-sm">
              Your identity and account details
            </p>
          </div>
        </div>

        {/* Section 1: Profile Header */}
        <Card>
          <div className="flex items-center gap-6">
            <ProfileAvatar
              url={profile?.avatarUrl ?? null}
              username={profile?.username || 'User'}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-gray-100 truncate">
                {profile?.username || 'User'}
              </h2>
              <p className="text-sm text-gray-400 truncate">{profile?.email}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <Calendar className="w-3.5 h-3.5" />
                Member since{' '}
                {memberSinceDate ? formatMemberSince(memberSinceDate) : '—'}
                {country && (
                  <span className="ml-2" title={country}>
                    {countryCodeToFlag(country)}
                  </span>
                )}
              </div>
            </div>
            <NavLink
              to="/settings"
              className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-gray-200 transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </NavLink>
          </div>
          <div className="mt-5 pt-5 border-t border-gray-800">
            <AvatarUploader
              currentUrl={profile?.avatarUrl ?? null}
              username={profile?.username || 'User'}
              onUploaded={handleAvatarUploaded}
              onDeleted={handleAvatarDeleted}
            />
          </div>
        </Card>

        {/* Section 2: Edit Account */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Pencil className="w-5 h-5 text-blue-400" />
            <h2 className="text-lg font-semibold text-gray-100">
              Account Information
            </h2>
          </div>

          {/* Display Name */}
          <div className="space-y-3 mb-6">
            <label className="block text-sm font-medium text-gray-300">
              Display Name
            </label>
            {editingName ? (
              <div className="flex gap-2">
                <Input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  autoFocus
                />
                <Button size="sm" onClick={handleSaveName}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingName(false);
                    setDisplayName(profile?.username || '');
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-gray-200">{profile?.username}</span>
                <button
                  onClick={() => setEditingName(true)}
                  className="text-gray-500 hover:text-gray-300 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {nameMessage && (
              <p
                className={`text-sm ${
                  nameMessage.type === 'success'
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}
              >
                {nameMessage.text}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-3 mb-6">
            <label className="block text-sm font-medium text-gray-300">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email
              </div>
            </label>
            <p className="text-sm text-gray-400 mb-2">{profile?.email}</p>
            <Input
              type="email"
              placeholder="New email address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={handleChangeEmail}
              loading={emailLoading}
              disabled={!newEmail || newEmail === profile?.email}
            >
              Update Email
            </Button>
            {emailMessage && (
              <p
                className={`text-sm ${
                  emailMessage.type === 'success'
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}
              >
                {emailMessage.text}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Change Password
              </div>
            </label>
            <Input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="New password (min 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={handleChangePassword}
              loading={passwordLoading}
              disabled={!currentPassword || !newPassword}
            >
              Update Password
            </Button>
            {passwordMessage && (
              <p
                className={`text-sm ${
                  passwordMessage.type === 'success'
                    ? 'text-green-400'
                    : 'text-red-400'
                }`}
              >
                {passwordMessage.text}
              </p>
            )}
          </div>
        </Card>

        {/* Section 3: XP & Level */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-semibold text-gray-100">XP & Level</h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
            <AchievementBadge
              level={level}
              totalXP={totalXP}
              size="lg"
              showProgress
            />
            <div className="flex-1 w-full grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-800/50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">Total XP</p>
                <p className="text-xl font-bold text-gray-100 tabular-nums">{totalXP}</p>
              </div>
              <div className="p-3 bg-gray-800/50 rounded-lg">
                <p className="text-xs text-gray-500 mb-1">This week</p>
                <p className="text-xl font-bold text-blue-400 tabular-nums">{weeklyXP}</p>
              </div>
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg col-span-2 flex items-center justify-between">
                <div><p className="text-xs text-gray-500 mb-1">Coins balance</p><p className="text-xl font-bold text-amber-300 tabular-nums">{coins}</p></div>
                <NavLink to="/store" className="text-xs font-medium text-amber-200 hover:text-amber-100 inline-flex items-center gap-1"><Coins className="w-3.5 h-3.5" />Open store</NavLink>
              </div>
              <div className="p-3 bg-gray-800/50 rounded-lg col-span-2">
                <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Today
                </p>
                <div className="flex items-baseline justify-between">
                  <p className="text-lg font-bold text-gray-100 tabular-nums">
                    {dailyXP?.total ?? 0} XP
                  </p>
                  {dailyXP?.xpEligible ? (
                    <span className="text-[10px] text-green-400">≥80% — XP active</span>
                  ) : (
                    <span className="text-[10px] text-gray-500">Need ≥80% for XP</span>
                  )}
                </div>
                {dailyXP && dailyXP.total > 0 && (
                  <p className="text-[11px] text-gray-500 mt-1">
                    Tasks +{dailyXP.taskXP}
                    {dailyXP.streakDayBonus > 0 && ` · Day bonus +${dailyXP.streakDayBonus}`}
                    {dailyXP.milestoneBonus > 0 && ` · Milestone +${dailyXP.milestoneBonus}`}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {LEVEL_DEFINITIONS.map((def) => {
              const unlocked = totalXP >= def.minXP;
              return (
                <div
                  key={def.level}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-center ${
                    unlocked
                      ? `${def.borderColor} ${def.bgColor}`
                      : 'border-gray-700/50 bg-gray-800/30 opacity-40'
                  }`}
                >
                  <span className="text-lg">{def.icon}</span>
                  <span className={`text-[10px] font-medium ${unlocked ? def.color : 'text-gray-500'}`}>
                    {def.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Section 4: Leaderboard Opt-in */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-semibold text-gray-100">Global Leaderboard</h2>
          </div>

          <p className="text-sm text-gray-400 mb-4">
            Publish your XP and streak to the global leaderboard. Other players will see your
            username, country flag, and achievement level. Your email and personal data remain private.
          </p>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="secondary"
              onClick={handlePublishLeaderboard}
              loading={publishing}
              className="gap-2"
            >
              <Globe className="w-4 h-4" />
              {profile?.isPublic ? 'Update on Leaderboard' : 'Publish to Leaderboard'}
            </Button>
            {profile?.isPublic && (
              <span className="text-xs text-green-400 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-400 rounded-full" />
                Public
              </span>
            )}
          </div>

          {publishMessage && (
            <p
              className={`text-sm mt-2 ${
                publishMessage.type === 'success' ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {publishMessage.text}
            </p>
          )}
        </Card>

        {/* Section 5: Streak Achievements */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-orange-400" />
            <h2 className="text-lg font-semibold text-gray-100">Streak Achievements</h2>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            {STREAK_MILESTONES.map((milestone) => {
              const unlocked = streak >= milestone.days;
              return (
                <div
                  key={milestone.days}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-colors ${
                    unlocked
                      ? 'border-orange-500/30 bg-orange-500/5'
                      : 'border-gray-700/50 bg-gray-800/30 opacity-40'
                  }`}
                >
                  <span className="text-2xl">{milestone.icon}</span>
                  <span
                    className={`text-xs font-medium ${
                      unlocked ? 'text-orange-300' : 'text-gray-500'
                    }`}
                  >
                    {milestone.label}
                  </span>
                  <span
                    className={`text-xs ${
                      unlocked ? 'text-gray-400' : 'text-gray-600'
                    }`}
                  >
                    {milestone.days} days
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Flame className="w-4 h-4 text-orange-400" />
              Current streak
            </div>
            <span className="text-lg font-bold text-orange-400">
              {streak} day{streak !== 1 ? 's' : ''}
            </span>
          </div>

          {nextMilestone && (
            <p className="text-xs text-gray-500 mt-3 text-center">
              {nextMilestone.days - streak} more day
              {nextMilestone.days - streak !== 1 ? 's' : ''} to unlock{' '}
              <span className="text-orange-400">{nextMilestone.label}</span>
            </p>
          )}

          <div className="flex items-center justify-between mt-3 p-3 bg-gray-800/50 rounded-lg">
            <span className="text-sm text-gray-400">Perfect days</span>
            <span className="text-sm font-semibold text-gray-200">
              {stats.perfectDays}
            </span>
          </div>
          <div className="flex items-center justify-between mt-2 p-3 bg-gray-800/50 rounded-lg">
            <span className="text-sm text-gray-400">Missions completed</span>
            <span className="text-sm font-semibold text-gray-200">
              {stats.totalCompleted}
            </span>
          </div>
        </Card>

        {/* Section 6: Link to Settings */}
        <NavLink to="/settings">
          <Card className="cursor-pointer hover:border-gray-600 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <Settings className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-200 group-hover:text-purple-300 transition-colors">
                    App Settings
                  </h3>
                  <p className="text-xs text-gray-500">
                    Theme, streak criteria, timezone, daily goal
                  </p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-gray-600 rotate-180 group-hover:text-purple-400 transition-colors" />
            </div>
          </Card>
        </NavLink>
      </motion.div>
    </MainLayout>
  );
}
