import { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { collection, addDoc, getDocs, query, orderBy, setDoc, doc, deleteDoc } from 'firebase/firestore';
import Navbar from '../components/Navbar';
import { LayoutDashboard, PlusCircle, List, CheckCircle, AlertCircle, Trash2, FileText, Edit } from 'lucide-react';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('category');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [categories, setCategories] = useState([]);
    const [articles, setArticles] = useState([]);

    // Article Form State
    const [articleForm, setArticleForm] = useState({
        id: '',
        title: '',
        description: '',
        source: '',
        url: '',
        imageUrl: '',
        date: new Date().toISOString().split('T')[0]
    });

    // Category Form State
    const [catForm, setCatForm] = useState({
        id: '',
        name: '',
        desc: '',
        icon: 'Shield',
        color: 'text-blue-400',
        border: 'hover:border-blue-500/50'
    });

    // Question Form State
    const [quesForm, setQuesForm] = useState({
        categoryId: '',
        text: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: ''
    });

    const INITIAL_CATEGORIES = [
        { id: 'web-security', name: 'Web Security', desc: 'Protecting websites and apps from XSS, SQLi, and other vulnerabilities.', icon: 'Globe', color: 'text-blue-500', border: 'hover:border-blue-500/50' },
        { id: 'network-security', name: 'Network Security', desc: 'Defending networks from intrusion, sniffing, and DDoS attacks.', icon: 'Wifi', color: 'text-green-500', border: 'hover:border-green-500/50' },
        { id: 'cryptography', name: 'Cryptography', desc: 'Testing knowledge of encryption, hashing, and digital signatures.', icon: 'Key', color: 'text-yellow-500', border: 'hover:border-yellow-500/50' },
        { id: 'social-engineering', name: 'Social Engineering', desc: 'Understanding human manipulation and phishing techniques.', icon: 'Users', color: 'text-purple-500', border: 'hover:border-purple-500/50' },
        { id: 'database-security', name: 'Database Security', desc: 'Hardening data storage and preventing sensitive data leaks.', icon: 'Database', color: 'text-red-500', border: 'hover:border-red-500/50' },
        { id: 'malware-analysis', name: 'Malware Analysis', desc: 'Static and dynamic analysis of viruses, worms, and trojans.', icon: 'Bug', color: 'text-orange-500', border: 'hover:border-orange-500/50' },
        { id: 'mobile-security', name: 'Mobile Security', desc: 'App sandboxing, permission management, and device security.', icon: 'Lock', color: 'text-cyan-500', border: 'hover:border-cyan-500/50' },
        { id: 'cloud-security', name: 'Cloud Security', desc: 'Securing AWS, Azure, and GCP resources and identity access.', icon: 'Globe', color: 'text-indigo-500', border: 'hover:border-indigo-500/50' },
        { id: 'incident-response', name: 'Incident Response', desc: 'Detecting, containing, and recovering from security breaches.', icon: 'Shield', color: 'text-pink-500', border: 'hover:border-pink-500/50' }
    ];

    const QUESTIONS_SEED = [
        { categoryId: 'web-security', text: 'Which of the following is an example of an XSS (Cross-Site Scripting) attack?', options: ['Injecting a SQL command to bypass login', 'Injecting a script that executes in a user browser', 'Overloading a server with traffic', 'Using a brute-force approach to guess passwords'], correctIndex: 1, explanation: 'XSS involves injecting malicious scripts into trusted websites that then execute in the victim\'s browser.' },
        { categoryId: 'web-security', text: 'What does a SQL Injection attack primarily target?', options: ['The client-side JavaScript', 'The web server operating system', 'The backend database', 'The network firewall'], correctIndex: 2, explanation: 'SQL Injection targets the backend database by manipulating input to execute malicious SQL statements.' },
        { categoryId: 'web-security', text: 'What is the purpose of a CSP (Content Security Policy)?', options: ['To encrypt data in transit', 'To speed up website loading', 'To prevent XSS and data injection attacks', 'To manage cookies'], correctIndex: 2, explanation: 'CSP is a security layer that helps detect and mitigate certain types of attacks, including Cross-Site Scripting (XSS) and data injection.' },
        { categoryId: 'web-security', text: 'Which HTTP header can help prevent Clickjacking?', options: ['Authorization', 'X-Frame-Options', 'Content-Type', 'User-Agent'], correctIndex: 1, explanation: 'X-Frame-Options tells the browser whether it should be allowed to render a page in a <frame>, <iframe> or <object>.' },
        { categoryId: 'network-security', text: 'Which protocol is used for secure remote login over a network?', options: ['Telnet', 'SSH', 'FTP', 'HTTP'], correctIndex: 1, explanation: 'SSH (Secure Shell) provides a secure channel over an unsecured network by encrypting the connection.' },
        { categoryId: 'network-security', text: 'What is the main function of a Firewall?', options: ['To speed up internet connection', 'To monitor and control incoming/outgoing network traffic', 'To store backup data', 'To encrypt local files'], correctIndex: 1, explanation: 'A firewall acts as a barrier between trusted and untrusted networks, filtering traffic based on security rules.' },
        { categoryId: 'network-security', text: 'Which layer of the OSI model does a traditional packet filter firewall operate on?', options: ['Application', 'Transport', 'Network', 'Physical'], correctIndex: 2, explanation: 'Packet filtering firewalls operate primarily at the Network layer (Layer 3) to filter traffic based on IP addresses.' },
        { categoryId: 'network-security', text: 'What does a DDoS attack stand for?', options: ['Direct Denial of Service', 'Distributed Denial of Service', 'Dedicated Denial of Service', 'Data Denial of Service'], correctIndex: 1, explanation: 'Distributed Denial of Service (DDoS) uses multiple systems to flood a target server with traffic, causing it to crash.' },
        { categoryId: 'cryptography', text: 'Which of the following is a symmetric encryption algorithm?', options: ['RSA', 'ECC', 'AES', 'Diffie-Hellman'], correctIndex: 2, explanation: 'AES (Advanced Encryption Standard) is a symmetric-key algorithm, meaning the same key is used for both encryption and decryption.' },
        { categoryId: 'cryptography', text: 'What is a Hash function mainly used for in security?', options: ['Encryption of large files', 'Verifying data integrity', 'Key exchange', 'Identity masking'], correctIndex: 1, explanation: 'Hashing creates a unique fingerprint of data; any change in data will result in a different hash, verifying integrity.' },
        { categoryId: 'cryptography', text: 'In asymmetric encryption, which key is used to encrypt data sent to a specific person?', options: ['The sender\'s private key', 'The recipient\'s public key', 'The sender\'s public key', 'The recipient\'s private key'], correctIndex: 1, explanation: 'In asymmetric (public-key) crypto, you encrypt using the recipient\'s public key so only they can decrypt with their private key.' },
        { categoryId: 'cryptography', text: 'What is a Salt in the context of password hashing?', options: ['Random data added to a password before hashing', 'A way to encrypt passwords', 'A database indexing technique', 'A password complexity rule'], correctIndex: 0, explanation: 'A salt is random data added to the hashing process to prevent duplicate hashes and defend against rainbow table attacks.' },
        { categoryId: 'social-engineering', text: 'What is Phishing?', options: ['Hacking a server through a vulnerability', 'Sending fraudulent emails to steal sensitive info', 'Spying on someone over their shoulder', 'Guessing a password based on birthdate'], correctIndex: 1, explanation: 'Phishing is a social engineering attack where attackers pose as legitimate entities to trick victims into revealing data.' },
        { categoryId: 'social-engineering', text: 'What is Tailgating in physical security?', options: ['Following someone into a secure area without authorization', 'Spilling coffee on a server', 'Stealing a laptop from a car', 'Using a fake ID'], correctIndex: 0, explanation: 'Tailgating (or piggybacking) is following an authorized person into a restricted area without proper identification.' },
        { categoryId: 'social-engineering', text: 'What is the term for social engineering performed over a phone call?', options: ['Phishing', 'Smishing', 'Vishing', 'Pretexting'], correctIndex: 2, explanation: 'Vishing (Voice Phishing) uses phone calls or VoIP to trick victims into providing sensitive information.' },
        { categoryId: 'social-engineering', text: 'What is Pretexting?', options: ['Encrypting a file with a fake extension', 'Creating a fabricated scenario to obtain information', 'Sending a text message with a virus', 'Using a public computer'], correctIndex: 1, explanation: 'Pretexting involves creating a story/pretext to trick victims into disclosing information or performing actions they normally wouldn\'t.' },
        { categoryId: 'database-security', text: 'Which principle should be applied to database user permissions?', options: ['Maximum Privilege', 'Least Privilege', 'No Privilege', 'Shared Privilege'], correctIndex: 1, explanation: 'The Principle of Least Privilege (PoLP) dictates users should only have the minimum permissions necessary for their tasks.' },
        { categoryId: 'database-security', text: 'What is Data Masking?', options: ['Deleting data permanently', 'Hiding sensitive data by replacing it with realistic fake data', 'Encrypting the entire hard drive', 'Blocking access to the database'], correctIndex: 1, explanation: 'Data Masking (or obfuscation) allows developers or testers to use realistic but non-sensitive data for work.' },
        { categoryId: 'database-security', text: 'What does TDE stand for in database security?', options: ['Total Data Encryption', 'Transparent Data Encryption', 'Timed Data Entry', 'Trusted Data Exchange'], correctIndex: 1, explanation: 'Transparent Data Encryption (TDE) encrypts the database files on disk to protect data at rest.' },
        { categoryId: 'database-security', text: 'Which tool is often used to audit database security configurations?', options: ['Postman', 'Wireshark', 'Scuba', 'Figma'], correctIndex: 2, explanation: 'Scuba is a well-known free tool for scanning databases for vulnerabilities and misconfigurations.' },
        { categoryId: 'malware-analysis', text: 'What is a Trojan Horse?', options: ['A virus that replicates automatically', 'Malware disguised as legitimate software', 'A script that steals cookies', 'A hardware logger'], correctIndex: 1, explanation: 'A Trojan disguises itself as useful or harmless software to gain unauthorized access to a system.' },
        { categoryId: 'malware-analysis', text: 'What is "Static Analysis" of malware?', options: ['Running the malware in a virtual machine', 'Examining the code without executing it', 'Monitoring network traffic', 'Checking file creation dates'], correctIndex: 1, explanation: 'Static analysis involves inspecting the binary or code of malware without actually running it to avoid infection.' },
        { categoryId: 'malware-analysis', text: 'What is a Sandbox used for?', options: ['Storing backups', 'An isolated environment for safely running malware', 'A fast database', 'A password manager'], correctIndex: 1, explanation: 'A Sandbox is a secure, isolated environment where suspicious files can be executed and observed without risking the host system.' },
        { categoryId: 'malware-analysis', text: 'What is Ransomware?', options: ['Software that displays ads', 'Malware that encrypts files and demands payment', 'Software that records keystrokes', 'Malware that joins a botnet'], correctIndex: 1, explanation: 'Ransomware locks or encrypts a victim\'s data and demands a ransom payment to restore access.' },
        { categoryId: 'mobile-security', text: 'What is a "Jailbreak" on an iOS device?', options: ['Replacing the battery', 'Removing software restrictions imposed by Apple', 'Installing a new app', 'Cracking the screen'], correctIndex: 1, explanation: 'Jailbreaking allows users to gain root access and install apps from outside the official App Store, bypassing security controls.' },
        { categoryId: 'mobile-security', text: 'What does MDM stand for in corporate mobile security?', options: ['Mobile Device Management', 'Mobile Data Monitoring', 'Mobile Device Masking', 'Multi Device Manager'], correctIndex: 0, explanation: 'Mobile Device Management (MDM) allows companies to secure, monitor, and manage employees\' mobile devices.' },
        { categoryId: 'mobile-security', text: 'What is the risk of "Sideloading" apps?', options: ['Increased battery usage', 'Installation of malware from untrusted sources', 'Slow network speed', 'Data overages'], correctIndex: 1, explanation: 'Sideloading (installing apps from outside official stores) bypasses security reviews, increasing the risk of malicious software.' },
        { categoryId: 'mobile-security', text: 'What is Biometric Authentication?', options: ['Using a digital certificate', 'Using physical characteristics like fingerprints', 'Using a physical token', 'Using a 2FA code'], correctIndex: 1, explanation: 'Biometrics uses unique biological traits like face, iris, or fingerprints for identity verification.' },
        { categoryId: 'cloud-security', text: 'What is the "Shared Responsibility Model" in cloud security?', options: ['The cloud provider is responsible for everything', 'The customer is responsible for everything', 'Responsibility is split between provider and customer', 'Responsibility is shared among all cloud customers'], correctIndex: 2, explanation: 'Provders (like AWS) secure "the cloud" (infra), while customers secure data/apps "in the cloud".' },
        { categoryId: 'cloud-security', text: 'What is an IAM Policy?', options: ['A rule for internet access', 'A set of permissions for users and resources', 'A backup strategy', 'An encryption algorithm'], correctIndex: 1, explanation: 'Identity and Access Management (IAM) policies define who has what access to which cloud resources.' },
        { categoryId: 'cloud-security', text: 'What is a "Bucket" in cloud storage context?', options: ['A physical server', 'A virtual container for storing objects/data', 'A network cable', 'A type of database record'], correctIndex: 1, explanation: 'In cloud storage (like S3), a bucket is a container for data stored as objects.' },
        { categoryId: 'cloud-security', text: 'What does "Serverless" security focus on?', options: ['Physical server locks', 'Securing functions and triggers', 'Managing hardware updates', 'Cooling system maintenance'], correctIndex: 1, explanation: 'Serverless (like Lambda) moves infra management to the provider, so security focuses on code, permissions, and event triggers.' },
        { categoryId: 'incident-response', text: 'What is the first phase of the Incident Response lifecycle?', options: ['Containment', 'Eradication', 'Preparation', 'Recovery'], correctIndex: 2, explanation: 'Preparation is the initial phase where organizations build the capability to respond to incidents.' },
        { categoryId: 'incident-response', text: 'What is a SIEM system?', options: ['A type of encryption', 'Security Information and Event Management', 'A secure email server', 'A password hashing algorithm'], correctIndex: 1, explanation: 'SIEM tools collect and analyze log data from across the network to detect suspicious activity.' },
        { categoryId: 'incident-response', text: 'What is the "Containment" phase?', options: ['Identifying the cause of the attack', 'Limiting the damage and preventing further spread', 'Removing the malware from the system', 'Restoring data from backups'], correctIndex: 1, explanation: 'Containment aims to stop the spread of an attack and minimize immediate impact on the organization.' },
        { categoryId: 'incident-response', text: 'What is a "Post-Incident Activity"?', options: ['Installing a new firewall', 'Documenting lessons learned', 'Changing the company logo', 'Buying new computers'], correctIndex: 1, explanation: 'The "Lessons Learned" phase is critical for improving future response based on the analysis of the recent incident.' }
    ];

    useEffect(() => {
        fetchCategories();
        fetchArticles();
    }, []);

    const fetchArticles = async () => {
        try {
            const q = query(collection(db, 'articles'), orderBy('date', 'desc'));
            const querySnapshot = await getDocs(q);
            const arts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setArticles(arts);
        } catch (error) {
            console.error("Error fetching articles:", error);
        }
    };

    const fetchCategories = async () => {
        try {
            const q = query(collection(db, 'categories'));
            const querySnapshot = await getDocs(q);
            const cats = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setCategories(cats);
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const docId = catForm.id || catForm.name.toLowerCase().replace(/\s+/g, '-');
            const catRef = doc(db, 'categories', docId);

            await setDoc(catRef, {
                ...catForm,
                id: docId,
                createdAt: new Date().toISOString()
            });

            setMessage({ type: 'success', text: `Category '${catForm.name}' added successfully!` });
            setCatForm({ id: '', name: '', desc: '', icon: 'Shield', color: 'text-blue-400', border: 'hover:border-blue-500/50' });
            fetchCategories();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to add category: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleSeedCategories = async () => {
        if (!window.confirm("This will deploy 9 starter categories. Continue?")) return;
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            for (const cat of INITIAL_CATEGORIES) {
                const catRef = doc(db, 'categories', cat.id);
                await setDoc(catRef, {
                    ...cat,
                    createdAt: new Date().toISOString()
                });
            }
            setMessage({ type: 'success', text: 'Successfully seeded 9 starter categories!' });
            fetchCategories();
        } catch (error) {
            setMessage({ type: 'error', text: 'Seeding failed: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleSeedQuestions = async () => {
        if (!window.confirm("This will deploy 36 starter questions. Continue?")) return;
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            for (const q of QUESTIONS_SEED) {
                await addDoc(collection(db, 'questions'), {
                    ...q,
                    createdAt: new Date().toISOString()
                });
            }
            setMessage({ type: 'success', text: 'Successfully seeded 36 starter questions!' });
        } catch (error) {
            setMessage({ type: 'error', text: 'Seeding failed: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            if (!quesForm.categoryId) throw new Error("Please select a category");

            await addDoc(collection(db, 'questions'), {
                ...quesForm,
                createdAt: new Date().toISOString()
            });

            setMessage({ type: 'success', text: 'Question added successfully!' });
            setQuesForm({
                categoryId: quesForm.categoryId,
                text: '',
                options: ['', '', '', ''],
                correctIndex: 0,
                explanation: ''
            });
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to add question: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const updateOption = (index, value) => {
        const newOptions = [...quesForm.options];
        newOptions[index] = value;
        setQuesForm({ ...quesForm, options: newOptions });
    };

    const handleDeleteCategory = async (catId) => {
        if (!window.confirm("Are you sure you want to delete this category? (Questions bounded to this category will become inaccessible)")) return;
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await deleteDoc(doc(db, 'categories', catId));
            setMessage({ type: 'success', text: 'Category deleted successfully!' });
            fetchCategories();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to delete category: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleSaveArticle = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            if (articleForm.id) {
                const artRef = doc(db, 'articles', articleForm.id);
                await setDoc(artRef, {
                    title: articleForm.title,
                    description: articleForm.description,
                    source: articleForm.source,
                    url: articleForm.url,
                    imageUrl: articleForm.imageUrl,
                    date: articleForm.date,
                    updatedAt: new Date().toISOString()
                }, { merge: true });
                setMessage({ type: 'success', text: 'Article updated successfully!' });
            } else {
                await addDoc(collection(db, 'articles'), {
                    title: articleForm.title,
                    description: articleForm.description,
                    source: articleForm.source,
                    url: articleForm.url,
                    imageUrl: articleForm.imageUrl,
                    date: articleForm.date,
                    createdAt: new Date().toISOString()
                });
                setMessage({ type: 'success', text: 'Article added successfully!' });
            }
            
            setArticleForm({ id: '', title: '', description: '', source: '', url: '', imageUrl: '', date: new Date().toISOString().split('T')[0] });
            fetchArticles();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to save article: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteArticle = async (artId) => {
        if (!window.confirm("Are you sure you want to delete this article?")) return;
        setLoading(true);
        setMessage({ type: '', text: '' });
        try {
            await deleteDoc(doc(db, 'articles', artId));
            setMessage({ type: 'success', text: 'Article deleted successfully!' });
            fetchArticles();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to delete article: ' + error.message });
        } finally {
            setLoading(false);
        }
    };

    const handleEditArticle = (article) => {
        setArticleForm({
            id: article.id,
            title: article.title,
            description: article.description,
            source: article.source,
            url: article.url,
            imageUrl: article.imageUrl || '',
            date: article.date || (article.createdAt ? article.createdAt.substring(0, 10) : new Date().toISOString().split('T')[0])
        });
        setActiveTab('article');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen pb-10">
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 mt-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white neon-text">Admin Command Center</h1>
                        <p className="text-gray-400 mt-1">Deploy new training modules and assessments.</p>
                    </div>
                </div>

                {message.text && (
                    <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/20 border border-green-500/50 text-green-400' : 'bg-red-500/20 border border-red-500/50 text-red-400'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        {message.text}
                    </div>
                )}

                <div className="glass-panel overflow-hidden">
                    <div className="flex border-b border-gray-700 bg-gray-800/50">
                        <button
                            onClick={() => setActiveTab('category')}
                            className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${activeTab === 'category' ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500' : 'text-gray-400 hover:text-gray-200'
                                }`}
                        >
                            <LayoutDashboard className="w-4 h-4" /> Add Category
                        </button>
                        <button
                            onClick={() => setActiveTab('question')}
                            className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${activeTab === 'question' ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500' : 'text-gray-400 hover:text-gray-200'
                                }`}
                        >
                            <PlusCircle className="w-4 h-4" /> Add Question
                        </button>
                        <button
                            onClick={() => {
                                setActiveTab('article');
                                if (!articleForm.id) setArticleForm({ id: '', title: '', description: '', source: '', url: '', imageUrl: '' });
                            }}
                            className={`flex-1 py-4 flex items-center justify-center gap-2 font-medium transition-colors ${activeTab === 'article' ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500' : 'text-gray-400 hover:text-gray-200'
                                }`}
                        >
                            <FileText className="w-4 h-4" /> {articleForm.id ? 'Edit Article' : 'Add Article'}
                        </button>
                    </div>

                    <div className="p-8">
                        {activeTab === 'category' ? (
                            <form onSubmit={handleAddCategory} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Category Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={catForm.name}
                                            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="e.g. Cloud Security"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Icon (Lucide Name)</label>
                                        <select
                                            value={catForm.icon}
                                            onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="Shield">Shield</option>
                                            <option value="Bug">Bug</option>
                                            <option value="Database">Database</option>
                                            <option value="Wifi">Wifi</option>
                                            <option value="Key">Key</option>
                                            <option value="Users">Users</option>
                                            <option value="Lock">Lock</option>
                                            <option value="Globe">Globe</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
                                    <textarea
                                        required
                                        value={catForm.desc}
                                        onChange={(e) => setCatForm({ ...catForm, desc: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                        placeholder="Briefly describe the category..."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Theme Color (Tailwind Class)</label>
                                        <input
                                            type="text"
                                            value={catForm.color}
                                            onChange={(e) => setCatForm({ ...catForm, color: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="text-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Border Class</label>
                                        <input
                                            type="text"
                                            value={catForm.border}
                                            onChange={(e) => setCatForm({ ...catForm, border: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="hover:border-blue-500/50"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Processing...' : <><PlusCircle className="w-5 h-5" /> Initialize Category</>}
                                </button>

                                <div className="border-t border-gray-700 pt-6 mt-6">
                                    <p className="text-gray-500 text-sm mb-4">Need a headstart? Deploy the standard cybersecurity modules.</p>
                                    <button
                                        type="button"
                                        onClick={handleSeedCategories}
                                        disabled={loading}
                                        className="w-full py-3 bg-gray-800 border border-gray-700 text-gray-300 font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                    >
                                        <List className="w-5 h-5" /> Seed 9 Starter Categories
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSeedQuestions}
                                        disabled={loading}
                                        className="w-full py-3 bg-gray-800 border border-gray-700 text-gray-300 font-bold rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-3"
                                    >
                                        <PlusCircle className="w-5 h-5" /> Seed 36 Starter Questions
                                    </button>
                                </div>
                            </form>
                        ) : activeTab === 'question' ? (
                            <form onSubmit={handleAddQuestion} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Target Category</label>
                                    <select
                                        required
                                        value={quesForm.categoryId}
                                        onChange={(e) => setQuesForm({ ...quesForm, categoryId: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Question Text</label>
                                    <textarea
                                        required
                                        value={quesForm.text}
                                        onChange={(e) => setQuesForm({ ...quesForm, text: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                        placeholder="What is the question?"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="block text-sm font-medium text-gray-400">Options</label>
                                    {quesForm.options.map((opt, idx) => (
                                        <div key={idx} className="flex gap-4 items-center">
                                            <span className="text-gray-500 font-bold w-4">{String.fromCharCode(65 + idx)}</span>
                                            <input
                                                type="text"
                                                required
                                                value={opt}
                                                onChange={(e) => updateOption(idx, e.target.value)}
                                                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder={`Option ${idx + 1}`}
                                            />
                                            <input
                                                type="radio"
                                                name="correct"
                                                checked={quesForm.correctIndex === idx}
                                                onChange={() => setQuesForm({ ...quesForm, correctIndex: idx })}
                                                className="w-5 h-5 accent-blue-500"
                                            />
                                        </div>
                                    ))}
                                    <p className="text-xs text-gray-500 italic mt-1">Check the radio button for the correct answer.</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Explanation</label>
                                    <textarea
                                        required
                                        value={quesForm.explanation}
                                        onChange={(e) => setQuesForm({ ...quesForm, explanation: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-20"
                                        placeholder="Why is this answer correct?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Processing...' : <><PlusCircle className="w-5 h-5" /> Deploy Question</>}
                                </button>
                            </form>
                        ) : activeTab === 'article' ? (
                            <form onSubmit={handleSaveArticle} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Article Title</label>
                                        <input
                                            type="text"
                                            required
                                            value={articleForm.title}
                                            onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Enter article title"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Source (Publisher)</label>
                                        <input
                                            type="text"
                                            required
                                            value={articleForm.source}
                                            onChange={(e) => setArticleForm({ ...articleForm, source: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="e.g. Hacker News, The Register"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Description (2-3 lines)</label>
                                    <textarea
                                        required
                                        value={articleForm.description}
                                        onChange={(e) => setArticleForm({ ...articleForm, description: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-24"
                                        placeholder="Brief description of the article..."
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Article URL</label>
                                        <input
                                            type="url"
                                            required
                                            value={articleForm.url}
                                            onChange={(e) => setArticleForm({ ...articleForm, url: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Image URL (Optional)</label>
                                        <input
                                            type="url"
                                            value={articleForm.imageUrl}
                                            onChange={(e) => setArticleForm({ ...articleForm, imageUrl: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="https://.../image.jpg"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Publication Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={articleForm.date}
                                            onChange={(e) => setArticleForm({ ...articleForm, date: e.target.value })}
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    {articleForm.id && (
                                        <button
                                            type="button"
                                            onClick={() => setArticleForm({ id: '', title: '', description: '', source: '', url: '', imageUrl: '', date: new Date().toISOString().split('T')[0] })}
                                            className="py-3 px-6 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-all focus:outline-none focus:ring-2 focus:ring-gray-500"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                    >
                                        {loading ? 'Processing...' : <><FileText className="w-5 h-5" /> {articleForm.id ? 'Update Article' : 'Deploy Article'}</>}
                                    </button>
                                </div>
                            </form>
                        ) : null}
                    </div>
                </div>

                <div className="mt-12">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
                        <List className="w-5 h-5 text-blue-400" /> Existing Categories
                    </h2>

                    {loading && <p className="text-gray-500 italic">Downloading mission profiles...</p>}

                    {!loading && categories.length === 0 && (
                        <div className="glass-panel p-8 text-center border-dashed border-gray-700">
                            <p className="text-gray-500">No categories found in direct access. Deploy your first mission above.</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        {categories.map(cat => (
                            <div key={cat.id} className="glass-panel p-4 flex justify-between items-center transition-all hover:border-blue-500/30 group">
                                <div>
                                    <p className="font-bold text-white leading-tight">{cat.name}</p>
                                    <p className="text-gray-500 text-[10px] font-mono mt-1 uppercase tracking-wider">{cat.id}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className={`text-xs px-2 py-1 rounded bg-gray-900/50 border border-gray-700/50 ${cat.color}`}>
                                        {cat.icon}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteCategory(cat.id)}
                                        className="text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Delete Category"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-12">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-6">
                        <FileText className="w-5 h-5 text-blue-400" /> Existing Articles
                    </h2>

                    {loading && <p className="text-gray-500 italic">Downloading articles...</p>}

                    {!loading && articles.length === 0 && (
                        <div className="glass-panel p-8 text-center border-dashed border-gray-700">
                            <p className="text-gray-500">No articles deployed yet.</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        {articles.map(article => (
                            <div key={article.id} className="glass-panel p-4 flex flex-col justify-between transition-all hover:border-blue-500/30 group gap-4">
                                <div>
                                    <p className="font-bold text-white leading-tight line-clamp-2">{article.title}</p>
                                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mt-1">{article.source}</p>
                                </div>
                                <div className="flex items-center justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => handleEditArticle(article)}
                                        className="text-gray-500 hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Edit Article"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteArticle(article.id)}
                                        className="text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        title="Delete Article"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
