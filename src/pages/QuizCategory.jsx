import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import * as LucideIcons from 'lucide-react';

export default function QuizCategory() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'categories'));
                const cats = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setCategories(cats);
            } catch (error) {
                console.error("Error fetching categories:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const iconMap = {
        Shield: LucideIcons.Shield,
        Database: LucideIcons.Database,
        Bug: LucideIcons.Bug,
        Wifi: LucideIcons.Wifi,
        Key: LucideIcons.Key,
        Users: LucideIcons.Users,
        Lock: LucideIcons.Lock,
        Globe: LucideIcons.Globe
    };

    return (
        <div className="min-h-screen">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
                <div className="mb-10 text-center">
                    <h2 className="text-4xl font-bold mb-4 text-white neon-text">Select a Mission Category</h2>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Choose your area of expertise to begin the assessment. Each category contains 15 randomized questions to test your cyber defense skills.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center text-gray-500 py-20">Scanning for missions...</div>
                    ) : categories.length === 0 ? (
                        <div className="col-span-full text-center text-gray-500 py-20">No missions found. Admin must deploy content.</div>
                    ) : (
                        categories.map((cat) => {
                            const Icon = iconMap[cat.icon] || LucideIcons.Shield;
                            return (
                                <Link key={cat.id} to={`/quiz/${cat.id}`} className={`glass-panel p-6 flex flex-col items-center text-center transition-all duration-300 hover:-translate-y-1 ${cat.border} group`}>
                                    <div className={`p-4 rounded-full bg-gray-800 mb-4 group-hover:scale-110 transition-transform ${cat.color}`}>
                                        <Icon className="w-10 h-10" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-100 group-hover:text-white mb-2">{cat.name}</h3>
                                    <p className="text-sm text-gray-400">{cat.desc}</p>
                                    <div className="mt-6 text-sm font-semibold text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                        Start Mission →
                                    </div>
                                </Link>
                            )
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
