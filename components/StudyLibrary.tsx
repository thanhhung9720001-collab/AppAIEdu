import React, { useState, useEffect } from 'react';
import { SavedSession, Flashcard } from '../types';
import { BookOpen, Calendar, Trash2, ArrowLeft, FileText, RotateCw, Archive, AlertTriangle } from 'lucide-react';

// Reusing ClickableFlashcard for the library view
const LibraryFlashcard: React.FC<{ data: Flashcard; index: number }> = ({ data, index }) => {
    const [isFlipped, setIsFlipped] = useState(false);
  
    return (
      <div 
        className="perspective-1000 h-48 cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
         <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front */}
            <div className="absolute w-full h-full backface-hidden bg-orange-50 rounded-xl p-4 flex flex-col justify-center items-center text-center shadow-sm border border-orange-100 hover:shadow-md transition-shadow">
              <span className="text-xs font-bold text-orange-400 mb-2 uppercase">Câu hỏi {index + 1}</span>
              <p className="font-semibold text-gray-800 text-lg">{data.question}</p>
              <div className="mt-4 text-xs text-orange-500 flex items-center gap-1 font-medium animate-pulse">
                <RotateCw size={12}/> Bấm để xem đáp án
              </div>
            </div>
            {/* Back */}
            <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-green-50 rounded-xl p-4 flex flex-col justify-center items-center text-center shadow-sm border border-green-100">
              <span className="text-xs font-bold text-green-500 mb-2 uppercase">Đáp án</span>
              <p className="text-gray-800 font-medium">{data.answer}</p>
              <div className="mt-4 text-xs text-green-600 flex items-center gap-1 opacity-70">
                 <RotateCw size={12}/> Bấm để quay lại
              </div>
            </div>
         </div>
      </div>
    );
};

const StudyLibrary: React.FC = () => {
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<SavedSession | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const loadSessions = () => {
      try {
        const data = localStorage.getItem('aiedu_library');
        if (data) {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
             setSessions(parsed);
          } else {
             setSessions([]);
          }
        }
      } catch (error) {
        console.error("Failed to load library", error);
      }
    };
    loadSessions();
  }, []);

  const initiateDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (deleteId) {
        const updated = sessions.filter(s => s.id !== deleteId);
        setSessions(updated);
        localStorage.setItem('aiedu_library', JSON.stringify(updated));
        if (selectedSession?.id === deleteId) {
          setSelectedSession(null);
        }
        setDeleteId(null);
    }
  };

  if (selectedSession) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6 animate-fade-in">
        <button 
          onClick={() => setSelectedSession(null)}
          className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition font-medium"
        >
          <ArrowLeft size={20} /> Quay lại thư viện
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-4">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedSession.title}</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                    <Calendar size={14} />
                    {new Date(selectedSession.timestamp).toLocaleDateString('vi-VN')} {new Date(selectedSession.timestamp).toLocaleTimeString('vi-VN')}
                </div>
            </div>
        </div>

        {/* Reusing the display layout from KnowledgeChunker */}
        <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-500">
          <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
            <FileText className="text-blue-500" /> Tóm tắt
          </h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{selectedSession.data.summary}</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-green-500">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <BookOpen className="text-green-500" /> Flashcards
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {selectedSession.data.flashcards?.map((card, idx) => (
                <LibraryFlashcard key={idx} data={card} index={idx} />
              ))}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 relative">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-orange-600 flex items-center justify-center gap-2">
          <Archive className="w-8 h-8" />
          Thư viện bài học
        </h2>
        <p className="text-gray-600">Kho tàng kiến thức bạn đã tích lũy.</p>
      </div>
      
      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-fade-in">
             <div className="flex flex-col items-center text-center mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                    <Trash2 size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Xóa bài học?</h3>
                <p className="text-gray-600 text-sm mt-2">
                    Bạn có chắc muốn xóa bài học này khỏi thư viện không? Hành động này không thể hoàn tác.
                </p>
             </div>
             <div className="flex gap-3">
                <button 
                  onClick={() => setDeleteId(null)}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition"
                >
                  Hủy
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition shadow-md"
                >
                  Xóa
                </button>
             </div>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow border border-gray-100">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
             <BookOpen className="text-gray-400 w-8 h-8" />
          </div>
          <p className="text-gray-500 text-lg">Chưa có bài học nào được lưu.</p>
          <p className="text-gray-400 text-sm mt-2">Hãy dùng "Máy Xay Kiến Thức" và lưu kết quả lại nhé!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {sessions.map((session) => (
            <div 
              key={session.id}
              onClick={() => setSelectedSession(session)}
              className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-orange-300 transition-all cursor-pointer group relative"
            >
              <div className="flex justify-between items-start mb-2">
                 <h3 className="font-bold text-lg text-gray-800 group-hover:text-orange-600 transition-colors line-clamp-1 pr-8">
                    {session.title}
                 </h3>
                 <button 
                    onClick={(e) => initiateDelete(session.id, e)}
                    className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition z-10"
                    title="Xóa"
                 >
                    <Trash2 size={18} />
                 </button>
              </div>
              <p className="text-sm text-gray-500 flex items-center gap-1.5 mb-4">
                 <Calendar size={14} />
                 {new Date(session.timestamp).toLocaleDateString('vi-VN')}
              </p>
              <div className="flex gap-2">
                 <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100 font-medium">
                    Tóm tắt
                 </span>
                 <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded border border-green-100 font-medium">
                    {session.data.flashcards.length} Flashcards
                 </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudyLibrary;