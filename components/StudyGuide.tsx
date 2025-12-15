import React, { useState } from 'react';
import { getSubjectGuide } from '../services/geminiService';
import { SubjectGuide, SUBJECTS } from '../types';
import { Compass, Map, Key, Library, ExternalLink, Lightbulb, Loader2, Search, AlertCircle } from 'lucide-react';

const StudyGuide: React.FC = () => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(SUBJECTS[0].id);
  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState<SubjectGuide | null>(null);

  const handleGetGuide = async () => {
    const subject = SUBJECTS.find(s => s.id === selectedSubjectId);
    if (!subject) return;

    setLoading(true);
    setGuide(null); // Clear previous result
    try {
      const data = await getSubjectGuide(subject.name);
      setGuide(data);
    } catch (error) {
      console.error(error);
      alert("La bàn đang bị nhiễu từ trường, thử lại sau nhé!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-green-600 flex items-center justify-center gap-2">
          <Compass className="w-8 h-8" />
          La Bàn Học Tập
        </h2>
        <p className="text-gray-600">Đừng học lạc lối. Biết mình cần học gì, tìm keyword ở đâu.</p>
      </div>

      {/* Input Section */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-green-100 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 w-full space-y-2">
          <label className="block text-sm font-medium text-gray-700">Chọn môn học sắp tới:</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 bg-white"
          >
            {SUBJECTS.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleGetGuide}
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Search />}
          Tìm hướng đi
        </button>
      </div>

      {guide && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Roadmap Section */}
          <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-500">
             <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center gap-2">
                <Map className="text-blue-500" /> Lộ trình kiến thức (Roadmap)
             </h3>
             <div className="relative border-l-2 border-blue-100 ml-3 pl-6 space-y-6">
                {guide.roadmap.length > 0 ? (
                  guide.roadmap.map((step, idx) => (
                    <div key={idx} className="relative">
                        <span className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-blue-500 border-2 border-white ring-2 ring-blue-100"></span>
                        <h4 className="font-bold text-gray-800">{step.step}</h4>
                        <p className="text-gray-600 text-sm mt-1">{step.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">Chưa có lộ trình cụ thể.</p>
                )}
             </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
              {/* Keywords Section */}
              <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-orange-500 flex flex-col">
                  <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center gap-2">
                      <Key className="text-orange-500" /> Keywords quan trọng
                  </h3>
                  <p className="text-sm text-gray-500 mb-4 italic">Dùng các từ khóa này để search Google, Youtube hoặc hỏi AI.</p>
                  
                  {guide.keywords.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {guide.keywords.map((kw, idx) => (
                            <span key={idx} className="bg-orange-50 text-orange-700 px-3 py-1.5 rounded-lg text-sm font-semibold border border-orange-100 hover:bg-orange-100 transition cursor-default">
                                #{kw}
                            </span>
                        ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-lg">
                      <AlertCircle size={18} />
                      <span className="text-sm">Không tìm thấy từ khóa nào.</span>
                    </div>
                  )}
              </div>

              {/* Resources Section */}
              <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-purple-500 flex flex-col">
                  <h3 className="font-bold text-xl text-gray-800 mb-4 flex items-center gap-2">
                      <Library className="text-purple-500" /> Nguồn tài liệu uy tín
                  </h3>
                  
                  {guide.resources.length > 0 ? (
                    <div className="space-y-4 flex-1">
                        {guide.resources.map((res, idx) => (
                            <div key={idx} className="group p-3 rounded-xl bg-purple-50 hover:bg-purple-100 transition border border-purple-100">
                                <div className="flex justify-between items-start">
                                    <span className="font-bold text-purple-900 text-sm">{res.name}</span>
                                    <a href={res.url} target="_blank" rel="noreferrer" className="text-purple-500 hover:text-purple-700">
                                        <ExternalLink size={16} />
                                    </a>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">{res.note}</p>
                            </div>
                        ))}
                    </div>
                  ) : (
                     <div className="flex items-center gap-2 text-purple-600 bg-purple-50 p-3 rounded-lg">
                      <AlertCircle size={18} />
                      <span className="text-sm">Chưa có tài liệu đề xuất.</span>
                    </div>
                  )}
              </div>
          </div>

          {/* Tips Section */}
          <div className="bg-gradient-to-r from-green-500 to-teal-600 p-6 rounded-2xl shadow-lg text-white">
                <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <Lightbulb className="text-yellow-300" size={24}/>
                    Lời khuyên từ Mentor
                </h3>
                <p className="italic opacity-95 text-lg font-medium">"{guide.tips}"</p>
          </div>

        </div>
      )}
    </div>
  );
};

export default StudyGuide;