import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Trophy, Medal, Award, Star, Loader2 } from 'lucide-react';

export default function Leaderboard() {
    const { currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                setLoading(true);
                // Fetch ordered by score, filter admins client-side to avoid composite index error
                const q = query(
                    collection(db, 'users'),
                    orderBy('highestScore', 'desc')
                );

                const querySnapshot = await getDocs(q);
                const leaderboardData = [];
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    // Filter out admin users
                    if (data.role !== 'admin') {
                        leaderboardData.push({ id: doc.id, ...data });
                    }
                });

                setUsers(leaderboardData.slice(0, 50));
            } catch (err) {
                console.error("Error fetching leaderboard:", err);
                setError(`Failed to load: ${err.message || err.toString()}`);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, []);

    const getRankIcon = (rank) => {
        switch (rank) {
            case 1: return <Trophy className="w-6 h-6 text-yellow-400" />;
            case 2: return <Medal className="w-6 h-6 text-gray-300" />;
            case 3: return <Award className="w-6 h-6 text-orange-400" />;
            default: return <span className="text-gray-500 font-mono w-6 text-center">{rank}</span>;
        }
    };

    return (
        <div className="min-h-screen pb-10">
            <Navbar />

            <div className="max-w-5xl mx-auto px-4 mt-8">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-black neon-text uppercase tracking-widest mb-2">Global Leaderboard</h1>
                    <p className="text-gray-400 text-sm tracking-widest uppercase">Elite Operatives Ranking</p>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
                        <p className="text-gray-400 animate-pulse uppercase tracking-widest text-xs">Decrypting Rankings...</p>
                    </div>
                ) : error ? (
                    <div className="glass-panel p-8 text-center border-red-500/30">
                        <p className="text-red-400 mb-4">{error}</p>
                        <button 
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-red-500/20 text-red-100 rounded hover:bg-red-500/30 transition-colors uppercase text-xs font-bold"
                        >
                            Retry
                        </button>
                    </div>
                ) : users.length === 0 ? (
                    <div className="glass-panel p-12 text-center">
                        <Star className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                        <p className="text-gray-500 uppercase tracking-widest">No data available yet. Start a quiz to lead!</p>
                    </div>
                ) : (
                    <div className="glass-panel overflow-hidden border-blue-500/10">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-900/50 border-b border-gray-800">
                                        <th className="px-6 py-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] w-20">Rank</th>
                                        <th className="px-6 py-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Operative</th>
                                        <th className="px-6 py-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-center">Highest Score</th>
                                        <th className="px-6 py-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-center">Total Score</th>
                                        <th className="px-6 py-5 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-center">Streak</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user, index) => {
                                        const rank = index + 1;
                                        const isCurrentUser = user.id === currentUser?.uid;
                                        
                                        return (
                                            <tr 
                                                key={user.id} 
                                                className={`border-b border-gray-800/50 transition-colors group ${
                                                    isCurrentUser ? 'bg-blue-500/10' : 'hover:bg-gray-800/30'
                                                }`}
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-center">
                                                        {getRankIcon(rank)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                                            rank === 1 ? 'bg-yellow-400/20 text-yellow-400 border border-yellow-400/30' : 
                                                            rank === 2 ? 'bg-gray-300/20 text-gray-300 border border-gray-300/30' :
                                                            rank === 3 ? 'bg-orange-400/20 text-orange-400 border border-orange-400/30' :
                                                            'bg-gray-800 text-gray-400'
                                                        }`}>
                                                            {user.displayName?.charAt(0) || user.email?.charAt(0) || '?'}
                                                        </div>
                                                        <div>
                                                            <div className={`font-bold text-sm ${isCurrentUser ? 'text-blue-400' : 'text-gray-200'}`}>
                                                                {user.displayName || 'Unknown Agent'}
                                                                {isCurrentUser && <span className="ml-2 text-[8px] bg-blue-500 text-white px-1.5 py-0.5 rounded uppercase tracking-tighter">You</span>}
                                                            </div>
                                                            <div className="text-[10px] text-gray-600 uppercase tracking-tighter">
                                                                ID: {user.id.substring(0, 8)}...
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`font-mono font-bold ${rank <= 3 ? 'text-white' : 'text-gray-400'}`}>
                                                        {user.highestScore || 0}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="text-gray-500 text-sm">{user.totalScore || 0}</span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <Star className={`w-3 h-3 ${user.currentStreak > 0 ? 'text-orange-500 fill-orange-500' : 'text-gray-700'}`} />
                                                        <span className={`text-xs ${user.currentStreak > 0 ? 'text-orange-400 font-bold' : 'text-gray-600'}`}>
                                                            {user.currentStreak || 0}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                <div className="mt-8 text-center">
                    <p className="text-[10px] text-gray-600 uppercase tracking-[0.3em]">
                        Data Refreshed Live from Cyber Command
                    </p>
                </div>
            </div>
        </div>
    );
}
