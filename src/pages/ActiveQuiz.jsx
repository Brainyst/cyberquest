import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../services/firebase';
import { collection, query, where, getDocs, updateDoc, doc, increment, addDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Clock, AlertTriangle, ChevronRight, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

export default function ActiveQuiz() {
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const { currentUser, userData } = useAuth();

    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
    const [quizFinished, setQuizFinished] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const q = query(collection(db, 'questions'), where('categoryId', '==', categoryId));
                const querySnapshot = await getDocs(q);

                let fetchedQuestions = querySnapshot.docs.map(doc => ({
                    text: doc.data().text,
                    options: doc.data().options,
                    correctIndex: doc.data().correctIndex,
                    explanation: doc.data().explanation
                }));

                const shuffled = [...fetchedQuestions].sort(() => 0.5 - Math.random()).slice(0, 15);
                setQuestions(shuffled);
            } catch (error) {
                console.error("Error fetching questions:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();
    }, [categoryId]);

    useEffect(() => {
        if (quizFinished || loading || questions.length === 0) return;

        if (timeLeft <= 0) {
            handleFinish();
            return;
        }
        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, quizFinished, loading, questions.length]);

    const handleSubmit = () => {
        const isCorrect = selectedOption === questions[currentIndex].correctIndex;
        if (isCorrect) setScore(prev => prev + 10);
        setIsSubmitted(true);
    };

    const handleNext = () => {
        setIsSubmitted(false);
        setSelectedOption(null);

        if (currentIndex + 1 < questions.length) {
            setCurrentIndex(prev => prev + 1);
        } else {
            handleFinish();
        }
    };

    const handleFinish = async () => {
        if (quizFinished) return;
        setQuizFinished(true);

        if (currentUser) {
            try {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                let lastActive = userData?.lastActiveDate ? new Date(userData.lastActiveDate.toDate()) : null;
                if (lastActive) lastActive.setHours(0, 0, 0, 0);
                
                let newStreak = userData?.currentStreak || 0;
                let newLongest = userData?.longestStreak || 0;
                
                if (!lastActive) {
                    newStreak = 1;
                } else {
                    const diffTime = Math.abs(today - lastActive);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                    
                    if (diffDays === 1) {
                        newStreak += 1;
                    } else if (diffDays > 1) {
                        newStreak = 1;
                    }
                }
                
                newLongest = Math.max(newStreak, newLongest);

                const userRef = doc(db, 'users', currentUser.uid);
                await updateDoc(userRef, {
                    totalScore: increment(score),
                    quizzesAttempted: increment(1),
                    highestScore: Math.max(score, userData?.highestScore || 0),
                    currentStreak: newStreak,
                    longestStreak: newLongest,
                    lastActiveDate: new Date()
                });

                await addDoc(collection(db, 'attempts'), {
                    userId: currentUser.uid,
                    categoryId,
                    score,
                    maxScore: questions.length * 10,
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                console.error("Error saving score:", error);
            }
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) return (
        <div className="min-h-screen">
            <Navbar />
            <div className="flex flex-col items-center justify-center mt-20 text-blue-400">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="font-mono uppercase tracking-widest animate-pulse">Scanning Secure Modules...</p>
            </div>
        </div>
    );

    if (questions.length === 0) return (
        <div className="min-h-screen">
            <Navbar />
            <div className="max-w-md mx-auto mt-20 glass-panel p-8 text-center border-red-500/30">
                <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-tighter">Protocol Failure</h2>
                <p className="text-gray-400 mb-6 font-light">No training data found for <span className="text-red-400 font-mono italic">{categoryId}</span>. Deployment required via Command Center.</p>
                <button
                    onClick={() => navigate('/categories')}
                    className="w-full py-3 bg-gray-800/50 text-gray-300 rounded-lg border border-gray-700 hover:border-gray-500 transition-all font-bold"
                >
                    Back to Terminal
                </button>
            </div>
        </div>
    );

    if (quizFinished) {
        return (
            <div className="min-h-screen pb-10">
                <Navbar />
                <div className="max-w-3xl mx-auto px-4 mt-10 text-center">
                    <div className="glass-panel p-12 border-blue-500/30">
                        <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mb-6 mx-auto border border-blue-500/50">
                            <ShieldAlert className="w-10 h-10 text-blue-400" />
                        </div>
                        <h2 className="text-4xl font-black mb-2 text-white neon-text uppercase tracking-widest">Mission Complete</h2>
                        <p className="text-gray-400 mb-8 font-mono">Assessment results processed and encrypted.</p>

                        <div className="text-6xl font-black text-blue-400 mb-10 tabular-nums">
                            {score}<span className="text-2xl text-gray-600 uppercase"> pts</span>
                        </div>

                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center gap-2 mx-auto"
                        >
                            Log to Terminal <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentIndex];

    return (
        <div className="min-h-screen pb-10">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 mt-8">
                <div className="glass-panel p-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
                        <div
                            className="h-full bg-blue-500 transition-all duration-500"
                            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                        ></div>
                    </div>

                    <div className="flex justify-between items-center mb-10 pt-4 border-b border-gray-700/50 pb-6">
                        <div>
                            <p className="text-[10px] text-blue-500 font-black uppercase tracking-[0.2em] mb-1">Active Operation: {categoryId.replace('-', ' ')}</p>
                            <h2 className="text-lg font-bold text-gray-100">Step {currentIndex + 1} of {questions.length}</h2>
                        </div>
                        <div className={`flex items-center gap-3 font-mono text-2xl font-bold ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-blue-400'}`}>
                            <Clock className={`w-6 h-6 ${timeLeft < 60 ? 'animate-bounce' : ''}`} />
                            {formatTime(timeLeft)}
                        </div>
                    </div>

                    <div className="mb-12">
                        <h3 className="text-2xl text-white font-medium mb-10 leading-snug">
                            {currentQ.text}
                        </h3>

                        <div className="grid grid-cols-1 gap-4">
                            {currentQ.options.map((opt, idx) => {
                                let styleClass = 'bg-gray-800/30 border-gray-700/50 hover:border-gray-500 text-gray-400 hover:text-gray-200';
                                let iconColor = 'bg-gray-700 text-gray-500 group-hover:bg-gray-600';
                                
                                if (isSubmitted) {
                                    if (idx === currentQ.correctIndex) {
                                        styleClass = 'bg-green-600/20 border-green-500 text-white shadow-lg shadow-green-500/10';
                                        iconColor = 'bg-green-500 text-white';
                                    } else if (idx === selectedOption) {
                                        styleClass = 'bg-red-600/20 border-red-500 text-white shadow-lg shadow-red-500/10';
                                        iconColor = 'bg-red-500 text-white';
                                    } else {
                                        styleClass = 'bg-gray-800/30 border-gray-700/50 text-gray-500 opacity-50';
                                        iconColor = 'bg-gray-800 text-gray-600';
                                    }
                                } else if (selectedOption === idx) {
                                    styleClass = 'bg-blue-600/10 border-blue-500 text-white shadow-lg shadow-blue-500/10';
                                    iconColor = 'bg-blue-500 text-white';
                                }

                                return (
                                    <button
                                        key={idx}
                                        disabled={isSubmitted}
                                        onClick={() => setSelectedOption(idx)}
                                        className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-200 group relative ${styleClass}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm transition-colors ${iconColor}`}>
                                                {String.fromCharCode(65 + idx)}
                                            </div>
                                            <span className="flex-1 font-medium">{opt}</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        
                        {isSubmitted && (
                            <div className={`mt-8 p-6 rounded-xl border-2 transition-all duration-300 ${selectedOption === currentQ.correctIndex ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'}`}>
                                <div className="flex items-start gap-4">
                                    {selectedOption === currentQ.correctIndex ? (
                                        <CheckCircle2 className="w-8 h-8 text-green-400 shrink-0" />
                                    ) : (
                                        <XCircle className="w-8 h-8 text-red-400 shrink-0" />
                                    )}
                                    <div>
                                        <h4 className={`text-lg font-black mb-2 uppercase tracking-wide ${selectedOption === currentQ.correctIndex ? 'text-green-400' : 'text-red-400'}`}>
                                            {selectedOption === currentQ.correctIndex ? 'Analysis Correct' : 'Analysis Incorrect'}
                                        </h4>
                                        <p className="text-gray-300 leading-relaxed font-light">
                                            <span className="font-bold text-white mr-2">Explanation:</span>
                                            {currentQ.explanation || "No explanation provided for this module."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between items-center pt-8 border-t border-gray-800/50">
                        <button
                            onClick={() => navigate('/categories')}
                            className="text-gray-500 hover:text-red-500 flex items-center gap-2 text-xs font-black uppercase tracking-widest transition-colors"
                        >
                            <AlertTriangle className="w-4 h-4" /> Abort Mission
                        </button>
                        <button
                            onClick={isSubmitted ? handleNext : handleSubmit}
                            disabled={selectedOption === null}
                            className="px-10 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:opacity-30 disabled:grayscale transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
                        >
                            {isSubmitted ? (currentIndex === questions.length - 1 ? 'End Mission' : 'Next') : 'Submit'} <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
