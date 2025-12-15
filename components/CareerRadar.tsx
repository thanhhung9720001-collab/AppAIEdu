import React, { useState } from 'react';
import { getCareerInsight } from '../services/geminiService';
import { CareerInsight, SUBJECTS } from '../types';
import { RadialBarChart, RadialBar, Legend, ResponsiveContainer, Tooltip } from 'recharts';
import { Radar, Briefcase, TrendingUp, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

const CareerRadar: React.FC = () => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(SUBJECTS[0].id);
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<CareerInsight | null>(null);

  const handleScan = async () => {
    const subject = SUBJECTS.find(s => s.id === selectedSubjectId);
    if (!subject) return;

    setLoading(true);
    try {
      const data = await getCareerInsight(subject.name, subject.role);
      setInsight(data);
    } catch (error) {
      console.error(error);
      alert("Radar bị nhiễu sóng, thử lại sau nhé!");
    } finally {
      setLoading(false);
    }
  };

  const chartData = insight ? [
    {
      name: 'Mức độ phù hợp',
      uv: insight.matchPercentage,
      fill: insight.matchPercentage > 75 ? '#22c55e' : insight.matchPercentage > 50 ? '#f97316' : '#ef4444',
    }
  ] : [];

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-orange-600 flex items-center justify-center gap-2">
          <Radar className="w-8 h-8" />
          Radar Định hướng Thực chiến
        </h2>
        <p className="text-gray-600">Đừng học mù quáng. Check xem môn này giúp gì cho ví tiền tương lai.</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-orange-100 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-1 w-full space-y-2">
          <label className="block text-sm font-medium text-gray-700">Chọn môn đang học:</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 bg-white"
          >
            {SUBJECTS.map(sub => (
              <option key={sub.id} value={sub.id}>{sub.name} (Target: {sub.role})</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleScan}
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {loading ? <Loader2 className="animate-spin" /> : <TrendingUp />}
          Quét thị trường
        </button>
      </div>

      {insight && (
        <div className="grid md:grid-cols-3 gap-6 animate-fade-in">
          {/* Chart Section */}
          <div className="bg-white p-6 rounded-2xl shadow-md col-span-1 border border-gray-100 flex flex-col items-center justify-center relative">
            <h3 className="text-lg font-bold text-gray-700 mb-2">Độ khớp Job</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="100%" barSize={20} data={chartData} startAngle={180} endAngle={0}>
                  <RadialBar
                    background
                    dataKey="uv"
                    cornerRadius={10}
                  />
                  <Tooltip formatter={(value) => `${value}%`} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 mt-6 text-center">
                <span className={`text-4xl font-extrabold ${insight.matchPercentage > 75 ? 'text-green-500' : 'text-orange-500'}`}>
                  {insight.matchPercentage}%
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-gray-700 bg-gray-100 px-3 py-1 rounded-full text-sm">
                <Briefcase size={14} />
                Lương: <strong>{insight.salaryRange}</strong>
            </div>
          </div>

          {/* Details Section */}
          <div className="md:col-span-2 space-y-6">
             {/* Missing Skills */}
            <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-red-400">
                <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                    <AlertTriangle className="text-red-500" size={20}/>
                    Cần học thêm (Thực tế yêu cầu)
                </h3>
                <div className="flex flex-wrap gap-2">
                    {insight.missingSkills?.length > 0 ? (
                        insight.missingSkills.map((skill, idx) => (
                            <span key={idx} className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-sm font-medium border border-red-100">
                                {skill}
                            </span>
                        ))
                    ) : (
                        <span className="text-gray-500 italic">Môn học này đã bao phủ khá đầy đủ các kỹ năng cần thiết!</span>
                    )}
                </div>
            </div>

            {/* Advice */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-md text-white">
                <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
                    <CheckCircle className="text-white" size={20}/>
                    Lời khuyên từ Radar
                </h3>
                <p className="italic opacity-90">"{insight.advice}"</p>
                {insight.outdatedContent?.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/20 text-sm">
                        <span className="font-bold text-yellow-300">Lưu ý:</span> Kiến thức về {insight.outdatedContent.join(', ')} có thể đã hơi cũ, đừng quá phụ thuộc.
                    </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerRadar;