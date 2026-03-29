import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import { ShieldCheck, Target, Award, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function Dashboard() {
    const { currentUser, userData } = useAuth();
    const [attempts, setAttempts] = useState([]);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, 'attempts'),
            where('userId', '==', currentUser.uid)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Sort client-side by timestamp
            data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            setAttempts(data);
        });

        return () => unsubscribe();
    }, [currentUser]);

    // Compute dynamic Line Chart data (Last 10 attempts)
    const performanceData = attempts.slice(-10).map((att, index) => ({
        name: `Attempt ${index + 1}`,
        score: att.score
    }));

    // Compute dynamic Bar Chart data (Accuracy per Category)
    const catMap = {};
    attempts.forEach(att => {
        if (!catMap[att.categoryId]) {
            catMap[att.categoryId] = { totalScore: 0, maxScore: 0 };
        }
        catMap[att.categoryId].totalScore += att.score;
        catMap[att.categoryId].maxScore += att.maxScore || 150;
    });

    const categoryData = Object.keys(catMap).map(catId => ({
        name: catId.replace('-', ' '),
        accuracy: Math.round((catMap[catId].totalScore / catMap[catId].maxScore) * 100)
    }));

    // Overall Average Accuracy for Stat Grid
    let avgAccuracy = 0;
    if (attempts.length > 0) {
        const totalSecured = attempts.reduce((acc, curr) => acc + curr.score, 0);
        const totalMax = attempts.reduce((acc, curr) => acc + (curr.maxScore || 150), 0);
        avgAccuracy = Math.round((totalSecured / totalMax) * 100);
    }

    return (
        <div className="min-h-screen pb-10">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white neon-text">
                        Welcome back, {userData?.displayName || 'Cyber Agent'}
                    </h1>
                    <p className="text-gray-400 mt-2">Here is your active security training module data.</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                    <div className="glass-panel p-5 flex items-center gap-4">
                        <div className="p-3 bg-blue-500/20 rounded-lg">
                            <Award className="w-8 h-8 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-400">Total Score</p>
                            <p className="text-2xl font-bold text-white">{userData?.totalScore || 0}</p>
                        </div>
                    </div>

                    <div className="glass-panel p-5 flex items-center gap-4">
                        <div className="p-3 bg-green-500/20 rounded-lg">
                            <ShieldCheck className="w-8 h-8 text-green-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-400">Highest Score</p>
                            <p className="text-2xl font-bold text-white">{userData?.highestScore || 0}</p>
                        </div>
                    </div>

                    <div className="glass-panel p-5 flex items-center gap-4">
                        <div className="p-3 bg-purple-500/20 rounded-lg">
                            <Activity className="w-8 h-8 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-400">Quizzes Attempted</p>
                            <p className="text-2xl font-bold text-white">{userData?.quizzesAttempted || 0}</p>
                        </div>
                    </div>

                    <div className="glass-panel p-5 flex items-center gap-4">
                        <div className="p-3 bg-orange-500/20 rounded-lg">
                            <Target className="w-8 h-8 text-orange-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-400">Average Accuracy</p>
                            <p className="text-2xl font-bold text-white">{avgAccuracy}%</p>
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-medium text-white mb-6">Recent Performance</h3>
                        <div className="h-64">
                            {performanceData.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    No missions completed yet.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={performanceData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="name" stroke="#9CA3AF" />
                                        <YAxis stroke="#9CA3AF" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#111827', borderColor: '#3b82f6', color: '#fff' }}
                                            itemStyle={{ color: '#60a5fa' }}
                                        />
                                        <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    <div className="glass-panel p-6">
                        <h3 className="text-lg font-medium text-white mb-6">Category Accuracy</h3>
                        <div className="h-64">
                            {categoryData.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-gray-500">
                                    No category data available.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={categoryData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                        <XAxis dataKey="name" stroke="#9CA3AF" />
                                        <YAxis stroke="#9CA3AF" />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#111827', borderColor: '#0ea5e9', color: '#fff' }}
                                            cursor={{ fill: 'rgba(55, 65, 81, 0.5)' }}
                                            formatter={(value) => [`${value}%`, 'Accuracy']}
                                        />
                                        <Bar dataKey="accuracy" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
