import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import Navbar from '../components/Navbar';
import { User, Award, Zap, Target, Loader2, Edit2, Check, X } from 'lucide-react';

export default function Profile() {
    const { currentUser, userData } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editBio, setEditBio] = useState('');
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        if (userData?.displayName) {
            setEditName(userData.displayName);
        } else if (currentUser?.displayName) {
            setEditName(currentUser.displayName);
        } else if (currentUser?.email) {
            setEditName(currentUser.email.split('@')[0]);
        }

        if (userData?.bio) {
            setEditBio(userData.bio);
        }
    }, [currentUser, userData]);

    const handleSaveProfile = async () => {
        if (!editName.trim()) {
            setError('Display name cannot be empty.');
            return;
        }

        if (editBio.trim() && editBio.trim().length < 10) {
            setError('Bio must be at least 10 characters long.');
            return;
        }

        if (editBio.trim().length > 100) {
            setError('Bio must be less than 100 characters.');
            return;
        }

        try {
            setError('');
            setSuccessMsg('');
            setSaving(true);

            await updateProfile(currentUser, { displayName: editName });

            const userRef = doc(db, 'users', currentUser.uid);
            await updateDoc(userRef, {
                displayName: editName,
                bio: editBio.trim()
            });

            setSuccessMsg('Profile updated successfully!');
            setIsEditing(false);
        } catch (err) {
            console.error('Error updating profile', err);
            setError('Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen pb-10">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 mt-8">
                <h1 className="text-3xl font-bold neon-text mb-8 uppercase tracking-wider">Operative Profile</h1>

                {error && <div className="bg-red-500/20 border border-red-500 text-red-100 p-4 rounded-lg mb-6">{error}</div>}
                {successMsg && <div className="bg-green-500/20 border border-green-500 text-green-100 p-4 rounded-lg mb-6">{successMsg}</div>}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* User Identity Section */}
                    <div className="glass-panel p-8 flex flex-col items-center text-center">
                        <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center border-4 border-blue-500/30 mb-6">
                            <User className="w-12 h-12 text-blue-400" />
                        </div>

                        <div className="w-full flex flex-col items-center mb-2">
                            {isEditing ? (
                                <div className="flex flex-col gap-3 w-full">
                                    <div>
                                        <label className="block text-[10px] text-gray-500 uppercase tracking-[0.2em] mb-1 font-black">Display Name</label>
                                        <input
                                            type="text"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500 text-center"
                                            disabled={saving}
                                            autoFocus
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] text-gray-500 uppercase tracking-[0.2em] mb-1 font-black">Bio (Min 10 chars)</label>
                                        <textarea
                                            value={editBio}
                                            onChange={(e) => setEditBio(e.target.value)}
                                            placeholder="Tell something about yourself..."
                                            className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-blue-500 text-center h-24 resize-none text-sm"
                                            disabled={saving}
                                        />
                                        <p className="text-[10px] text-gray-600 mt-1">{editBio.length}/100 characters</p>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSaveProfile}
                                            disabled={saving}
                                            className="flex-1 py-2 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition-colors flex items-center justify-center gap-2 font-bold uppercase text-xs"
                                        >
                                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Save Changes</>}
                                        </button>

                                        <button
                                            onClick={() => {
                                                setIsEditing(false);
                                                setEditName(userData?.displayName || currentUser?.displayName || currentUser?.email?.split('@')[0]);
                                                setEditBio(userData?.bio || '');
                                            }}
                                            disabled={saving}
                                            className="px-4 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* ✅ FIXED CENTERED NAME */}
                                    <div className="relative w-full text-center group">
                                        <h2 className="text-2xl font-bold text-white">
                                            {userData?.displayName || currentUser?.displayName || currentUser?.email?.split('@')[0]}
                                        </h2>

                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all p-1"
                                            title="Edit Profile"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* ✅ IMPROVED BIO */}
                                    <div className="mt-6 w-full">
                                        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 backdrop-blur-sm">

                                            <div className="flex items-center justify-between mb-2">
                                                <p className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-black">
                                                    Agent Bio
                                                </p>

                                                {!userData?.bio && (
                                                    <button
                                                        onClick={() => setIsEditing(true)}
                                                        className="text-[10px] text-blue-400 hover:text-blue-300 font-bold uppercase"
                                                    >
                                                        Add Bio
                                                    </button>
                                                )}
                                            </div>

                                            <p className={`text-sm leading-relaxed ${userData?.bio ? 'text-gray-300' : 'text-gray-600 italic'
                                                }`}>
                                                {userData?.bio
                                                    ? userData.bio
                                                    : "No bio added yet. Define your cyber identity."
                                                }
                                            </p>

                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid (UNCHANGED) */}
                    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="glass-panel p-6 flex items-start gap-4 border-blue-500/20">
                            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
                                <Award className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Total Score</p>
                                <p className="text-3xl font-black text-white">{userData?.totalScore || 0}</p>
                            </div>
                        </div>

                        <div className="glass-panel p-6 flex items-start gap-4 border-purple-500/20">
                            <div className="p-3 bg-purple-500/10 rounded-lg text-purple-400">
                                <Target className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Highest Score</p>
                                <p className="text-3xl font-black text-white">{userData?.highestScore || 0}</p>
                            </div>
                        </div>

                        <div className="glass-panel p-6 flex items-start gap-4 border-orange-500/20">
                            <div className="p-3 bg-orange-500/10 rounded-lg text-orange-400">
                                <Zap className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Current Streak</p>
                                <p className="text-3xl font-black text-white">{userData?.currentStreak || 0} <span className="text-sm text-gray-500">days</span></p>
                            </div>
                        </div>

                        <div className="glass-panel p-6 flex items-start gap-4 border-green-500/20">
                            <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
                                <Zap className="w-8 h-8 fill-current" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Longest Streak</p>
                                <p className="text-3xl font-black text-white">{userData?.longestStreak || 0} <span className="text-sm text-gray-500">days</span></p>
                            </div>
                        </div>

                        <div className="sm:col-span-2 glass-panel p-6 flex items-center justify-between mt-2">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-gray-800 rounded-lg text-gray-400">
                                    <div className="w-8 h-8 flex items-center justify-center font-black">#</div>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">Missions Accomplished</p>
                                    <p className="text-xl font-bold text-white">{userData?.quizzesAttempted || 0} Quizzes</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}