import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import { Newspaper, ExternalLink, Calendar } from 'lucide-react';

export default function CyberInsights() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, 'articles'), orderBy('date', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const arts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setArticles(arts);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching insights:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const formatDate = (isoString) => {
        if (!isoString) return '';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(isoString).toLocaleDateString(undefined, options);
    };

    return (
        <div className="min-h-screen pb-10">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <div className="mb-8 flex items-center gap-3">
                    <Newspaper className="w-8 h-8 text-blue-500" />
                    <div>
                        <h1 className="text-3xl font-bold text-white neon-text">Cyber Insights</h1>
                        <p className="text-gray-400 mt-1">Curated security intelligence and latest threat reports.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    </div>
                ) : articles.length === 0 ? (
                    <div className="glass-panel p-12 text-center border-dashed border-gray-700 mt-8">
                        <Newspaper className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-300">No Intelligence Available</h2>
                        <p className="text-gray-500 mt-2">Check back later for curated cybersecurity articles.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {articles.map(article => (
                            <div key={article.id} className="glass-panel overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(59,130,246,0.1)] group">
                                {article.imageUrl ? (
                                    <div className="h-48 w-full overflow-hidden border-b border-gray-700/50">
                                        <img
                                            src={article.imageUrl}
                                            alt={article.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                ) : (
                                    <div className="h-48 w-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center border-b border-gray-700/50">
                                        <Newspaper className="w-16 h-16 text-gray-700" />
                                    </div>
                                )}

                                <div className="p-6 flex flex-col flex-1">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-bold uppercase tracking-wider text-blue-400 px-2 py-1 bg-blue-500/10 rounded">
                                            {article.source}
                                        </span>
                                        {article.date && (
                                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {formatDate(article.date)}
                                            </span>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold text-white mb-3 line-clamp-2 group-hover:text-blue-400 transition-colors">
                                        {article.title}
                                    </h3>

                                    <p className="text-gray-400 text-sm mb-6 line-clamp-3 flex-1">
                                        {article.description}
                                    </p>

                                    <div className="mt-auto">
                                        <a
                                            href={article.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-bold text-white bg-gray-800 hover:bg-blue-600 px-4 py-2.5 rounded-lg transition-all w-full justify-center group/btn border border-gray-700 hover:border-blue-500"
                                        >
                                            Read More
                                            <ExternalLink className="w-4 h-4 transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
