
import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ArticleCard } from './components/ArticleCard';
import { Page, User, Article, SiteConfig, UserRole } from './types';
import { analyzeArticle } from './services/geminiService';

const ADMIN_CREDENTIALS = [
  { email: 'thumbsolu@gmail.com', password: '042774' },
  { email: 'sorianoavegail32@gmail.com', password: '042774' }
];

const INITIAL_EXPERTS: User[] = [
  {
    id: 'admin1',
    email: 'thumbsolu@gmail.com',
    name: 'ADMIN EXPERT',
    role: 'admin',
    followers: 12500,
    expertiseField: 'LPG Distribution & Operational Logistics',
    isVerified: true,
    socialLink: 'https://linkedin.com/in/admin'
  }
];

const INITIAL_ARTICLES: Article[] = [
  {
    id: '1',
    title: 'LPG Distribution: Real-World Logistics',
    content: 'Breaking down the actual tested concepts of LPG distribution. We focus on vehicle routing problems, cylinder maintenance cycles, and local safety compliance that theoretical models often miss.',
    tags: ['LPG', 'Operations', 'Business Concept'],
    likes: 245,
    hearts: 189,
    authorId: 'admin1',
    authorName: 'Admin Expert',
    createdAt: new Date().toISOString(),
    isConsultation: true,
    mediaUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image'
  },
  {
    id: '2',
    title: 'Subscription Economy in Logistics',
    content: 'How the model of recurring LPG delivery can stabilize cash flow for small to medium distributors. Actual data from our 2023 pilot program.',
    tags: ['Finance', 'Logistics'],
    likes: 88,
    hearts: 54,
    authorId: 'admin1',
    authorName: 'Admin Expert',
    createdAt: new Date().toISOString(),
    isConsultation: false,
    mediaUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    mediaType: 'image'
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [experts, setExperts] = useState<User[]>(INITIAL_EXPERTS);
  const [currentPage, setCurrentPage] = useState<Page>(Page.Home);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [selectedExpertId, setSelectedExpertId] = useState<string | null>(null);
  const [expertTab, setExpertTab] = useState<'bio' | 'articles' | 'consultations'>('bio');
  const [followersCount, setFollowersCount] = useState(2540);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>({
    siteName: 'ExpertConnect',
    primaryColor: '#4f46e5',
    maintenanceMode: false,
    allowPublicPosting: false,
    featuredArticleId: '2',
    featuredConsultationId: '1'
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [signupName, setSignupName] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isConsultation, setIsConsultation] = useState(false);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [expertName, setExpertName] = useState('');
  const [expertise, setExpertise] = useState('');
  const [socialLink, setSocialLink] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [paypalLoaded, setPaypalLoaded] = useState(false);

  const profileInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const paypalButtonRef = useRef<HTMLDivElement>(null);

  // Load PayPal SDK
  useEffect(() => {
    const clientId = process.env.PAYPAL_CLIENT_ID || '';
    if (!clientId) {
      console.warn("PayPal Client ID is missing. Subscription features will be disabled.");
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&vault=true&intent=subscription`;
    script.async = true;
    script.onload = () => setPaypalLoaded(true);
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  // Render PayPal button when SDK is loaded
  useEffect(() => {
    if (paypalLoaded && paypalButtonRef.current && currentPage === Page.Pricing) {
      // Clear any existing buttons
      paypalButtonRef.current.innerHTML = '';

      // @ts-ignore - PayPal SDK is loaded dynamically
      if (window.paypal) {
        // @ts-ignore
        window.paypal.Buttons({
          style: {
            shape: 'rect',
            color: 'black',
            layout: 'vertical',
            label: 'subscribe'
          },
          createSubscription: function (data: any, actions: any) {
            return actions.subscription.create({
              plan_id: 'P-7PA38157KE922504FNGHEDLY'
            });
          },
          onApprove: function (data: any, actions: any) {
            // Update user role to subscriber
            if (user) {
              setUser({ ...user, role: 'subscriber' });
              alert(`Subscription successful! ID: ${data.subscriptionID}`);
              setCurrentPage(Page.Home);
            }
          },
          onError: function (err: any) {
            console.error('PayPal Subscription Error:', err);
            alert('There was an error processing your subscription. Please try again.');
          }
        }).render(paypalButtonRef.current);
      }
    }
  }, [paypalLoaded, currentPage, user]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();

    if (isSignUp) {
      if (!signupName || !email || password.length < 6) {
        setLoginError('Please fill in all fields correctly.');
        return;
      }
      setUser({
        id: Math.random().toString(36).substr(2, 9),
        email,
        name: signupName,
        role: 'guest',
        followers: 0
      });
      setCurrentPage(Page.Home);
    } else {
      const adminCreds = ADMIN_CREDENTIALS.find(c => c.email === email && c.password === password);
      if (adminCreds) {
        const existing = experts.find(ex => ex.email === email);
        const newUser = existing || {
          id: 'admin-' + Math.random().toString(36).substr(2, 4),
          email,
          name: email.split('@')[0].toUpperCase(),
          role: 'admin',
          followers: 12500,
          isVerified: true
        } as User;
        setUser(newUser);
        if (!existing) setExperts([...experts, newUser]);
        setCurrentPage(Page.Admin);
      } else if (email && password.length >= 6) {
        setUser({
          id: Math.random().toString(36).substr(2, 9),
          email,
          name: email.split('@')[0],
          role: 'guest',
          followers: 0
        });
        setCurrentPage(Page.Home);
      } else {
        setLoginError('Invalid credentials or password too short.');
      }
    }
  };

  const handleExpertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms || !expertise || !socialLink) return;
    if (user) {
      const updatedUser: User = {
        ...user,
        role: 'expert',
        name: expertName || user.name,
        expertiseField: expertise,
        socialLink: socialLink,
        isVerified: true
      };
      setUser(updatedUser);
      setExperts([...experts, updatedUser]);
      setCurrentPage(Page.Profile);
    }
  };

  const handleAuthorClick = (authorId: string) => {
    setSelectedExpertId(authorId);
    setExpertTab('bio');
    setCurrentPage(Page.ExpertHub);
  };

  const isSubscriberLevel = (u: User | null) => u && ['admin', 'contributor', 'expert', 'subscriber'].includes(u.role);
  const canManageContent = (u: User | null) => u && ['admin', 'contributor', 'expert'].includes(u.role);

  const ExpertHubView = ({ expert }: { expert: User }) => {
    const expertArticles = articles.filter(a => a.authorId === expert.id);
    const expertConsultations = expertArticles.filter(a => a.isConsultation);

    return (
      <div className="max-w-5xl mx-auto space-y-10 pb-20">
        {/* Professional Header */}
        <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden relative">
          <div className="h-64 bg-slate-900 relative">
            {expert.backgroundImageUrl && <img src={expert.backgroundImageUrl} className="w-full h-full object-cover opacity-60" alt="" />}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>

            {/* Dynamic Badge & Verification */}
            <div className="absolute top-8 right-8 flex space-x-3">
              {expert.isVerified && (
                <div className="bg-indigo-600/90 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center space-x-2 text-white shadow-lg">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg>
                  <span className="text-xs font-black uppercase tracking-widest">Verified Expert</span>
                </div>
              )}
            </div>

            <div className="absolute -bottom-16 left-12 w-40 h-40 rounded-[3rem] bg-white p-2 shadow-2xl ring-8 ring-white overflow-hidden">
              <img src={expert.profileImageUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${expert.email}`} className="w-full h-full object-cover rounded-[2.5rem]" alt="" />
            </div>
          </div>

          <div className="pt-24 pb-12 px-12">
            <div className="flex justify-between items-start mb-10">
              <div className="space-y-2">
                <h2 className="text-5xl font-black text-slate-900 tracking-tighter">{expert.name}</h2>
                <p className="text-xl text-indigo-600 font-bold tracking-tight">{expert.expertiseField || 'Subject Matter Expert'}</p>
                <div className="flex items-center space-x-4 pt-2">
                  {expert.socialLink && (
                    <a href={expert.socialLink} target="_blank" className="bg-slate-50 p-2 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                    </a>
                  )}
                </div>
              </div>
              <div className="flex space-x-4">
                <button className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black hover:bg-indigo-700 shadow-xl shadow-indigo-100">Follow Expert</button>
                <button className="bg-white border-2 border-slate-100 text-slate-800 px-8 py-4 rounded-2xl font-black hover:bg-slate-50">Contact</button>
              </div>
            </div>

            {/* Dynamic Sub-Navigation */}
            <div className="flex border-b border-slate-100 space-x-12">
              {[
                { id: 'bio', label: 'Professional Bio', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
                { id: 'articles', label: `Insights (${expertArticles.length})`, icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z' },
                { id: 'consultations', label: `Consultations (${expertConsultations.length})`, icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setExpertTab(tab.id as any)}
                  className={`pb-4 text-sm font-black uppercase tracking-widest flex items-center space-x-2 transition-all border-b-2 ${expertTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} /></svg>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Tab Content */}
        <div className="animate-in fade-in duration-500">
          {expertTab === 'bio' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="md:col-span-2 space-y-8">
                <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100">
                  <h3 className="text-xl font-black mb-6 text-slate-800 uppercase tracking-widest">Expertise Summary</h3>
                  <p className="text-slate-600 leading-relaxed text-lg">
                    As a verified professional in <strong>{expert.expertiseField}</strong>, {expert.name} brings over a decade of field-tested experience to ExpertConnect.
                    Their work focuses on practical operational benchmarks, moving beyond theory into the actual complexities of high-stakes business distribution and logistics management.
                  </p>
                </section>
              </div>
              <div className="space-y-8">
                <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl">
                  <h3 className="text-sm font-black uppercase tracking-widest mb-6 opacity-60">Verification Status</h3>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 bg-white/10 p-4 rounded-2xl">
                      <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" /></svg></div>
                      <div><p className="text-xs font-black uppercase">Identity</p><p className="text-xs font-medium text-slate-400">Verfied via Valid ID</p></div>
                    </div>
                    <div className="flex items-center space-x-3 bg-white/10 p-4 rounded-2xl">
                      <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white"><svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg></div>
                      <div><p className="text-xs font-black uppercase">Social Link</p><p className="text-xs font-medium text-slate-400">Professional Profile Matched</p></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {expertTab === 'articles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {expertArticles.map(a => <ArticleCard key={a.id} article={a} onLike={() => { }} onHeart={() => { }} onAuthorClick={handleAuthorClick} />)}
              {expertArticles.length === 0 && <p className="text-center py-20 text-slate-400 font-bold col-span-full">No articles published yet.</p>}
            </div>
          )}

          {expertTab === 'consultations' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {expertConsultations.map(a => <ArticleCard key={a.id} article={a} onLike={() => { }} onHeart={() => { }} onAuthorClick={handleAuthorClick} isLocked={!isSubscriberLevel(user)} />)}
              {expertConsultations.length === 0 && <p className="text-center py-20 text-slate-400 font-bold col-span-full">No archived consultations yet.</p>}
            </div>
          )}
        </div>
      </div>
    );
  };

  // handleFileUpload manages local file selection and generates previews for article media
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaUrl(reader.result as string);
        setMediaType(file.type.startsWith('video') ? 'video' : 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostArticle = async () => {
    if (!newTitle || !newContent) return;
    setIsAnalyzing(true);
    const analysis = await analyzeArticle(newContent);
    setIsAnalyzing(false);
    const newArt: Article = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      content: newContent,
      tags: analysis.tags.length > 0 ? analysis.tags : ['General'],
      likes: 0,
      hearts: 0,
      authorId: user?.id || 'guest',
      authorName: user?.name || 'Guest',
      createdAt: new Date().toISOString(),
      isConsultation,
      mediaUrl: mediaUrl || `https://picsum.photos/seed/${Math.random()}/800/400`,
      mediaType: mediaType
    };
    setArticles([newArt, ...articles]);
    setNewTitle('');
    setNewContent('');
    setMediaUrl('');
    setIsConsultation(false);
  };

  const renderContent = () => {
    switch (currentPage) {
      case Page.Home:
      case Page.Articles:
        return (
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-8">Professional Network Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map(art => (
                <ArticleCard
                  key={art.id}
                  article={art}
                  onLike={() => { }}
                  onHeart={() => { }}
                  onAuthorClick={handleAuthorClick}
                  isLocked={art.isConsultation && !isSubscriberLevel(user)}
                />
              ))}
            </div>
          </div>
        );

      case Page.Consultations:
        return (
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-8 text-center">Field-Tested Consultations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.filter(a => a.isConsultation).map(art => (
                <ArticleCard
                  key={art.id}
                  article={art}
                  onLike={() => { }}
                  onHeart={() => { }}
                  onAuthorClick={handleAuthorClick}
                  isLocked={!isSubscriberLevel(user)}
                />
              ))}
            </div>
          </div>
        );

      case Page.ExpertHub:
        const exp = experts.find(e => e.id === selectedExpertId);
        return exp ? <ExpertHubView expert={exp} /> : <div className="text-center py-20">Expert profile not found.</div>;

      case Page.Profile:
        return user ? <ExpertHubView expert={user} /> : null;

      case Page.ExpertRegister:
        return (
          <div className="max-w-3xl mx-auto py-12 px-6">
            <div className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100">
              <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Expert Certification Hub</h2>
              <p className="text-slate-500 mb-10 font-medium">To maintain professional integrity, all Experts must be verified.</p>

              <form onSubmit={handleExpertSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full Legal Name</label>
                    <input value={expertName} onChange={e => setExpertName(e.target.value)} required placeholder="As shown on ID" className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Field of Expertise</label>
                    <input value={expertise} onChange={e => setExpertise(e.target.value)} required placeholder="e.g. LPG Logistics" className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Social Media Verification Link (e.g. LinkedIn)</label>
                  <input value={socialLink} onChange={e => setSocialLink(e.target.value)} required placeholder="https://linkedin.com/in/..." className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity Document (PDF/JPG)</label>
                  <div className="relative h-32 border-2 border-dashed border-slate-200 rounded-[1.5rem] bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors">
                    <input type="file" required className="absolute inset-0 opacity-0 cursor-pointer" />
                    <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <p className="text-xs font-bold text-slate-500">Upload Valid ID for Verification</p>
                  </div>
                </div>
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-200 space-y-4">
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-800">Expert IP & Liability Agreement</h4>
                  <div className="text-xs text-slate-500 h-40 overflow-y-auto pr-2 space-y-4 leading-relaxed custom-scrollbar">
                    <p><strong>1. Original Work</strong>: The Expert warrants that all content shared, specifically "Actual Tested Concepts," is their proprietary knowledge or used with explicit authorization.</p>
                    <p><strong>2. Anti-Piracy</strong>: ExpertConnect operates a zero-tolerance policy for Intellectual Property theft. Violations result in immediate termination and potential legal action.</p>
                    <p><strong>3. Content Authenticity</strong>: Contributions must reflect real-world business outcomes. Theoretical plagiarism is prohibited.</p>
                  </div>
                  <label className="flex items-center space-x-3 cursor-pointer select-none">
                    <input type="checkbox" checked={agreedToTerms} onChange={e => setAgreedToTerms(e.target.checked)} required className="w-6 h-6 rounded-lg text-indigo-600 border-slate-300" />
                    <span className="text-[11px] font-bold text-slate-700">I solemnly declare the authenticity of my expertise and agree to the Professional Hub Terms.</span>
                  </label>
                </div>
                <button type="submit" className="w-full py-6 bg-indigo-600 text-white rounded-[2rem] font-black text-xl hover:bg-indigo-700 shadow-2xl transition-all shadow-indigo-100">Verify & Become Expert</button>
              </form>
            </div>
          </div>
        );

      case Page.Pricing:
        return (
          <div className="max-w-6xl mx-auto py-12 px-6">
            <div className="text-center mb-16 space-y-4">
              <h2 className="text-6xl font-black text-slate-900 tracking-tighter">Professional Tiers</h2>
              <p className="text-slate-500 max-w-lg mx-auto font-medium text-xl">Join the ecosystem of field-tested knowledge.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-10">
              <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 flex flex-col hover:scale-105 transition-transform">
                <h3 className="text-2xl font-black text-slate-800 mb-2">Knowledge Seeker</h3>
                <div className="text-5xl font-black mb-10">$19.99<span className="text-base opacity-40 font-bold ml-1">/mo</span></div>
                <ul className="space-y-5 mb-12 flex-1">
                  {['Full Consultation Access', 'Expert Follow Capability', 'Priority Q&A Sessions'].map(f => (
                    <li key={f} className="flex items-center text-slate-600 font-bold text-sm">
                      <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>{f}
                    </li>
                  ))}
                </ul>
                {/* PayPal Subscription Button */}
                <div ref={paypalButtonRef} className="w-full">
                  {!paypalLoaded && (
                    <div className="w-full py-5 bg-slate-200 text-slate-500 rounded-3xl font-black text-lg text-center animate-pulse">
                      Loading PayPal...
                    </div>
                  )}
                </div>
              </div>
              <div className="bg-indigo-600 p-12 rounded-[3.5rem] shadow-2xl text-white transform scale-110 border-4 border-white/20 flex flex-col relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[5rem] flex items-center justify-center p-6"><svg className="w-full h-full text-white/40" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg></div>
                <h3 className="text-2xl font-black mb-2">Verified Expert Hub</h3>
                <div className="text-5xl font-black mb-10">$49.99<span className="text-base opacity-60 font-bold ml-1">/mo</span></div>
                <ul className="space-y-5 mb-12 flex-1">
                  {['Dedicated Expert Profile Page', 'Publish Premium Consultations', 'Intellectual Property Protection', 'Identity Verification Badge'].map(f => (
                    <li key={f} className="flex items-center font-bold text-sm">
                      <svg className="w-5 h-5 text-indigo-300 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>{f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => setCurrentPage(Page.ExpertRegister)} className="w-full py-5 bg-white text-indigo-700 rounded-3xl font-black text-lg shadow-xl">Apply for Verification</button>
              </div>
            </div>
          </div>
        );

      case Page.Admin:
        if (!canManageContent(user)) return <div className="text-center py-20">Access Denied</div>;
        return (
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-100">
              <h3 className="text-2xl font-black mb-8 text-slate-800">Expert Content Deployment</h3>
              <div className="grid grid-cols-1 gap-6">
                <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Insight Headline" className="w-full p-5 rounded-2xl bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-bold" />
                <textarea value={newContent} onChange={e => setNewContent(e.target.value)} placeholder="Professional content and data..." rows={6} className="w-full p-5 rounded-2xl bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none" />
                <div className="flex items-center space-x-4 bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-200">
                  <input type="file" onChange={handleFileUpload} className="text-xs font-black uppercase text-slate-400" />
                  {mediaUrl && <div className="w-16 h-16 rounded-xl bg-slate-200 overflow-hidden"><img src={mediaUrl} className="w-full h-full object-cover" /></div>}
                </div>
                <label className="flex items-center space-x-3 p-4 bg-slate-50 rounded-2xl border cursor-pointer">
                  <input type="checkbox" checked={isConsultation} onChange={e => setIsConsultation(e.target.checked)} className="w-6 h-6 rounded text-indigo-600" />
                  <span className="text-sm font-black uppercase tracking-widest text-slate-600">Premium Consultation Listing</span>
                </label>
                <button onClick={handlePostArticle} disabled={isAnalyzing} className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xl">
                  {isAnalyzing ? "Processing..." : "Deploy to Network"}
                </button>
              </div>
            </div>
          </div>
        );

      case Page.About:
        return (
          <div className="max-w-4xl mx-auto py-10">
            <div className="bg-white p-16 rounded-[4rem] shadow-sm border border-slate-100">
              <h2 className="text-6xl font-black text-slate-900 mb-10 tracking-tighter">Beyond Theory.</h2>
              <p className="text-slate-600 text-xl leading-relaxed font-medium">ExpertConnect provides direct access to the "Actual Concepts" of business logistics. Our verified network of experts bridge the gap between classroom models and boardroom reality.</p>
            </div>
          </div>
        );

      case Page.Terms:
        return (
          <div className="max-w-4xl mx-auto py-12 px-6">
            <div className="bg-white p-16 rounded-[3rem] shadow-sm border border-slate-100 prose prose-slate max-w-none">
              <h2 className="text-4xl font-black mb-8">Service Terms & Compliance</h2>
              <p className="text-lg">ExpertConnect is committed to intellectual property integrity. All "Verified Experts" must undergo a rigorous identity check. Reproduction of consultation data outside the platform is strictly prohibited and constitutes a breach of professional agreement.</p>
            </div>
          </div>
        );

      default:
        return <div className="text-center py-20">Page Not Found</div>;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-50 via-white to-slate-50">
        <div className="bg-white p-12 rounded-[4rem] shadow-2xl w-full max-w-md border border-white/50 relative overflow-hidden">
          <div className="flex justify-center mb-10">
            <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white font-black text-4xl shadow-2xl transform -rotate-6">EC</div>
          </div>
          <h1 className="text-4xl font-black text-center text-slate-900 mb-2 tracking-tighter">{isSignUp ? 'Join ExpertConnect' : 'ExpertConnect'}</h1>
          <p className="text-slate-400 text-center font-bold uppercase tracking-widest text-[10px] mb-10">{isSignUp ? 'Create your professional account' : 'Professional Knowledge Network'}</p>
          <form onSubmit={handleAuth} className="space-y-6">
            {isSignUp && (
              <input type="text" value={signupName} onChange={e => setSignupName(e.target.value)} placeholder="Full Name" required className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
            )}
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email Address" required className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Secure Password" required className="w-full p-5 rounded-[1.5rem] bg-slate-50 border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-600 outline-none font-medium transition-all" />
            {loginError && <p className="text-rose-500 text-xs font-bold text-center">{loginError}</p>}
            <button className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xl hover:bg-indigo-700 shadow-2xl transition-all">
              {isSignUp ? 'Create Account' : 'Enter Platform'}
            </button>
          </form>
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setLoginError('');
              }}
              className="text-indigo-600 font-bold text-sm hover:underline"
            >
              {isSignUp ? 'Already have an account? Login' : 'New here? Create an account'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} />
      <main className="ml-64 p-12 min-h-screen">
        <header className="flex justify-between items-center mb-16 bg-white/60 backdrop-blur-xl p-6 px-10 rounded-[2.5rem] border border-white shadow-xl sticky top-10 z-10 ring-1 ring-slate-100">
          <div className="flex items-center space-x-12">
            <div className="flex flex-col">
              <span className="text-3xl font-black text-slate-900 tracking-tighter">{followersCount.toLocaleString()}</span>
              <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Global Reach</span>
            </div>
            <div className="h-10 w-px bg-slate-100"></div>
            <button onClick={() => setFollowersCount(prev => prev + 1)} className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-slate-100">Grow Network</button>
          </div>
          <div className="flex items-center space-x-8">
            <div className="text-right cursor-pointer" onClick={() => setCurrentPage(Page.Profile)}>
              <span className="block text-sm font-black text-slate-900 tracking-tight">{user.name}</span>
              <span className={`block text-[10px] font-black uppercase tracking-widest ${user.role === 'expert' || user.role === 'admin' ? 'text-amber-500' : 'text-indigo-500'}`}>{user.role}</span>
            </div>
            <div className="w-14 h-14 rounded-[1.5rem] bg-white border-4 border-slate-50 shadow-xl overflow-hidden cursor-pointer hover:ring-4 ring-indigo-50 transition-all" onClick={() => setCurrentPage(Page.Profile)}>
              <img src={user.profileImageUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`} alt="avatar" className="w-full h-full object-cover" />
            </div>
            <button onClick={() => setUser(null)} className="p-4 text-slate-300 hover:text-rose-500 transition-all"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg></button>
          </div>
        </header>
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
