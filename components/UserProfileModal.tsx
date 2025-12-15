import React from 'react';
import { UserProfile, SavedSession } from '../types';
import { X, User, Mail, CreditCard, LogOut, BookOpen, Star, ShieldCheck } from 'lucide-react';

interface UserProfileModalProps {
  user: UserProfile;
  onClose: () => void;
  onLogout: () => void;
  savedSessionsCount: number;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, onClose, onLogout, savedSessionsCount }) => {
  // Simple "Rank" calculation based on saved sessions
  const getRank = (count: number) => {
    if (count > 20) return { title: "Học Giả Uyên Bác", color: "text-purple-600", bg: "bg-purple-100" };
    if (count > 10) return { title: "Ong Chăm Chỉ", color: "text-orange-600", bg: "bg-orange-100" };
    if (count > 0) return { title: "Tân Binh AIEdu", color: "text-blue-600", bg: "bg-blue-100" };
    return { title: "Người Qua Đường", color: "text-gray-600", bg: "bg-gray-100" };
  };

  const rank = getRank(savedSessionsCount);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden relative border border-gray-100">
        
        {/* Background Decorative Header */}
        <div className="h-28 bg-gradient-to-r from-orange-400 to-red-500 relative">
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-white/20 text-white rounded-full hover:bg-white/30 transition backdrop-blur-md"
            >
                <X size={20} />
            </button>
            <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        {/* Avatar & Main Info */}
        <div className="px-6 pb-6 relative -mt-12 text-center">
            <div className="w-24 h-24 mx-auto rounded-full border-4 border-white shadow-md overflow-hidden bg-white mb-3">
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mt-2 ${rank.bg} ${rank.color}`}>
                <Star size={12} fill="currentColor" />
                {rank.title}
            </div>

            {/* Info Cards */}
            <div className="mt-6 space-y-3 text-left">
                {user.studentId && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="bg-white p-2 rounded-lg shadow-sm text-gray-500">
                            <CreditCard size={18} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400 font-medium uppercase">Mã Sinh Viên</p>
                            <p className="text-sm font-semibold text-gray-800 font-mono tracking-wide">{user.studentId}</p>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="bg-white p-2 rounded-lg shadow-sm text-gray-500">
                        <Mail size={18} />
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-xs text-gray-400 font-medium uppercase">Email</p>
                        <p className="text-sm font-semibold text-gray-800 truncate">{user.email}</p>
                    </div>
                </div>

                 <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="bg-white p-2 rounded-lg shadow-sm text-gray-500">
                        <BookOpen size={18} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 font-medium uppercase">Bài học đã lưu</p>
                        <p className="text-sm font-semibold text-gray-800">{savedSessionsCount} bài</p>
                    </div>
                </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-8 pt-4 border-t border-gray-100">
                <button 
                    onClick={onLogout}
                    className="w-full py-3 rounded-xl border border-red-100 text-red-600 font-bold hover:bg-red-50 transition flex items-center justify-center gap-2"
                >
                    <LogOut size={18} />
                    Đăng xuất
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfileModal;