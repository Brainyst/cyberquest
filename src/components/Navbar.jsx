import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, LogOut, User, LayoutDashboard, PlayCircle, Newspaper, Settings, Trophy } from 'lucide-react';

export default function Navbar() {
    const { currentUser, logout, userData } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out', error);
        }
    }

    if (!currentUser) return null;

    return (
        <nav className="glass-panel rounded-none border-x-0 border-t-0 mb-8 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/dashboard" className="flex items-center gap-2">
                            <ShieldAlert className="w-8 h-8 text-blue-500" />
                            <span className="font-bold text-xl neon-text hidden sm:block">QuizGuard</span>
                        </Link>

                        <div className="hidden md:block ml-10">
                            <div className="flex items-baseline space-x-4">
                                <Link to="/dashboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex gap-2 items-center">
                                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                                </Link>
                                <Link to="/categories" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex gap-2 items-center">
                                    <PlayCircle className="w-4 h-4" /> Quizzes
                                </Link>
                                <Link to="/insights" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex gap-2 items-center">
                                    <Newspaper className="w-4 h-4" /> Cyber Insights
                                </Link>
                                <Link to="/leaderboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex gap-2 items-center">
                                    <Trophy className="w-4 h-4" /> Leaderboard
                                </Link>
                                {userData?.role === 'admin' && (
                                    <Link to="/admin" className="text-purple-400 hover:text-purple-300 px-3 py-2 rounded-md text-sm font-medium flex gap-2 items-center border border-purple-500/30 bg-purple-500/10">
                                        <Settings className="w-4 h-4" /> Admin
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link to="/profile" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-sm border border-transparent hover:border-blue-500/30 p-1.5 rounded-full pr-3 bg-gray-800/30">
                            <User className="w-4 h-4 text-blue-400 ml-1" />
                            <span className="hidden sm:block">{userData?.displayName || currentUser.email.split('@')[0]}</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-md focus:outline-none"
                            title="Logout"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
