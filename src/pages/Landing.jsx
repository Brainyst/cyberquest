import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function Landing() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
            <ShieldAlert className="w-24 h-24 text-blue-500 mb-6" />
            <h1 className="text-5xl font-bold mb-4 neon-text">CyberQuest</h1>
            <p className="text-xl text-gray-400 mb-8 max-w-md">
                Test Your Cyber Defense Skills. Learn how to protect yourself against modern cyber threats.
            </p>

            <div className="flex gap-4">
                <Link to="/register" className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-colors shadow-lg shadow-blue-500/30">
                    Get Started
                </Link>
                <Link to="/login" className="px-8 py-3 bg-gray-800 border border-gray-700 hover:border-blue-500 text-white rounded-lg font-semibold transition-colors">
                    Login
                </Link>
            </div>
        </div>
    );
}
