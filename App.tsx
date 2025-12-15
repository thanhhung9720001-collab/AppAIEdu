import React, { useState, useEffect } from 'react';
import { ViewState, UserProfile } from './types';
import KnowledgeChunker from './components/KnowledgeChunker';
import SocraticDebugger from './components/SocraticDebugger';
import StudyGuide from './components/StudyGuide';
import StudyLibrary from './components/StudyLibrary';
import Login from './components/Login';
import UserProfileModal from './components/UserProfileModal';
import { Brain, Code2, Compass, GraduationCap, Archive, LogOut, User as UserIcon } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [studyContext, setStudyContext] = useState<string>('');
  const [showProfile, setShowProfile] = useState(false);
  const [libraryCount, setLibraryCount] = useState(0);

  // Update library count whenever view changes (simple re-check)
  useEffect(() => {
    try {
        const data = localStorage.getItem('aiedu_library');
        if (data) {
            const parsed = JSON.parse(data);
            setLibraryCount(Array.isArray(parsed) ? parsed.length : 0);
        }
    } catch(e) { setLibraryCount(0); }
  }, [view, user]);

  const handleStartDebate = (context: string) => {
    setStudyContext(context);
    setView(ViewState.DEBUGGER);
  };

  const handleLogin = (userProfile: UserProfile) => {
    setUser(userProfile);
  };

  const handleLogout = () => {
    setUser(null);
    setShowProfile(false);
    setView(ViewState.HOME);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (view) {
      case ViewState.CHUNKER:
        return <KnowledgeChunker onStartDebate={handleStartDebate} />;
      case ViewState.DEBUGGER:
        return <SocraticDebugger studyContext={studyContext} />;
      case ViewState.GUIDE:
        return <StudyGuide />;
      case ViewState.LIBRARY:
        return <StudyLibrary />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full max-w-5xl mx-auto px-4 py-12 animate-fade-in">
             <div className="bg-orange-600 p-4 rounded-full mb-6 shadow-xl">
               <GraduationCap className="w-16 h-16 text-white" />
             </div>
             <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-4 text-center">
               AIEdu <span className="text-orange-600">Poly</span>
             </h1>
             <p className="text-xl text-gray-600 text-center max-w-2xl mb-8">
               Trợ thủ đắc lực cho sinh viên FPT Polytechnic. Học nhàn hơn, code vui hơn, ra trường lương cao hơn.
             </p>
             
             <div className="mb-12 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 cursor-pointer hover:bg-gray-50 transition" onClick={() => setShowProfile(true)}>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-sm text-gray-600">Xin chào, <strong>{user.name}</strong></span>
             </div>

             <div className="grid md:grid-cols-4 gap-4 w-full">
                <button 
                  onClick={() => setView(ViewState.CHUNKER)}
                  className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-gray-100 group"
                >
                  <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-500 transition-colors mx-auto md:mx-0">
                    <Brain className="text-blue-600 group-hover:text-white w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Máy Xay Kiến Thức</h3>
                  <p className="text-gray-500 text-sm">Xay nhỏ slide 50 trang thành Mindmap và Flashcard trong 5 giây.</p>
                </button>

                <button 
                  onClick={() => setView(ViewState.DEBUGGER)}
                  className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-gray-100 group"
                >
                  <div className="bg-orange-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-500 transition-colors mx-auto md:mx-0">
                    <Code2 className="text-orange-600 group-hover:text-white w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Sư phụ Socratic</h3>
                  <p className="text-gray-500 text-sm">Bug đỏ lòm lúc 2h sáng? Sư phụ sẽ hỏi xoáy đáp xoay giúp bạn tự fix.</p>
                </button>

                <button 
                  onClick={() => setView(ViewState.GUIDE)}
                  className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-gray-100 group"
                >
                  <div className="bg-green-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-500 transition-colors mx-auto md:mx-0">
                    <Compass className="text-green-600 group-hover:text-white w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">La Bàn Học Tập</h3>
                  <p className="text-gray-500 text-sm">Biết học gì, tìm keyword ở đâu và nguồn tài liệu uy tín.</p>
                </button>

                <button 
                  onClick={() => setView(ViewState.LIBRARY)}
                  className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 border border-gray-100 group"
                >
                  <div className="bg-purple-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-500 transition-colors mx-auto md:mx-0">
                    <Archive className="text-purple-600 group-hover:text-white w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Thư viện bài học</h3>
                  <p className="text-gray-500 text-sm">Xem lại các bài đã "xay" và ôn tập Flashcard mọi lúc.</p>
                </button>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {showProfile && (
         <UserProfileModal 
            user={user} 
            onClose={() => setShowProfile(false)} 
            onLogout={handleLogout}
            savedSessionsCount={libraryCount}
         />
      )}

      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => setView(ViewState.HOME)}>
               <div className="bg-orange-600 p-1.5 rounded-lg mr-2">
                 <GraduationCap className="h-6 w-6 text-white" />
               </div>
               <span className="font-bold text-xl text-gray-900 hidden md:block">AIEdu</span>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Navigation Links (Desktop) */}
              <div className="hidden md:flex items-center space-x-2">
                <button 
                  onClick={() => setView(ViewState.CHUNKER)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${view === ViewState.CHUNKER ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Máy Xay
                </button>
                <button 
                  onClick={() => setView(ViewState.DEBUGGER)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${view === ViewState.DEBUGGER ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Sư Phụ
                </button>
                <button 
                  onClick={() => setView(ViewState.GUIDE)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${view === ViewState.GUIDE ? 'text-green-600 bg-green-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  La Bàn
                </button>
                <button 
                  onClick={() => setView(ViewState.LIBRARY)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition whitespace-nowrap ${view === ViewState.LIBRARY ? 'text-orange-600 bg-orange-50' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Thư viện
                </button>
              </div>

              {/* User Profile Trigger */}
              <div 
                className="flex items-center gap-3 pl-4 border-l border-gray-200 cursor-pointer group"
                onClick={() => setShowProfile(true)}
              >
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <img 
                            src={user.avatar} 
                            alt={user.name} 
                            className="w-9 h-9 rounded-full border border-gray-200 group-hover:border-orange-400 transition"
                        />
                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden lg:block group-hover:text-orange-600 transition">
                        {user.name}
                    </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto py-6">
        <div className="text-center text-gray-400 text-sm">
          AIEdu © {new Date().getFullYear()} - Dành riêng cho sinh viên FPT Polytechnic.
        </div>
      </footer>
    </div>
  );
};

export default App;