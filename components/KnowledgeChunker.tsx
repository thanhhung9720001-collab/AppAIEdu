import React, { useState, useCallback } from 'react';
import { generateChunkedKnowledge } from '../services/geminiService';
import { ChunkingResult, Flashcard, SavedSession } from '../types';
import { Upload, BookOpen, Brain, FileText, Loader2, FileCheck, X, FileWarning, RotateCw, CheckCircle, Link as LinkIcon, Globe, Youtube, MessageCircleQuestion, CloudLightning } from 'lucide-react';
import JSZip from 'jszip';

// --- Sub-component: Clickable Flashcard ---
const ClickableFlashcard: React.FC<{ data: Flashcard; index: number }> = ({ data, index }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="perspective-1000 h-48 cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
       <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
          {/* Front (Question) */}
          <div className="absolute w-full h-full backface-hidden bg-orange-50 rounded-xl p-4 flex flex-col justify-center items-center text-center shadow-sm border border-orange-100 hover:shadow-md transition-shadow">
            <span className="text-xs font-bold text-orange-400 mb-2 uppercase">Câu hỏi {index + 1}</span>
            <p className="font-semibold text-gray-800 text-lg">{data.question}</p>
            <div className="mt-4 text-xs text-orange-500 flex items-center gap-1 font-medium animate-pulse">
              <RotateCw size={12}/> Bấm để xem đáp án
            </div>
          </div>
          
          {/* Back (Answer) */}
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

interface KnowledgeChunkerProps {
  onStartDebate?: (context: string) => void;
}

// --- Main Component ---
const KnowledgeChunker: React.FC<KnowledgeChunkerProps> = ({ onStartDebate }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [inputText, setInputText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<{ name: string; mimeType: string; data: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ChunkingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processingFile, setProcessingFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const processFile = async (file: File) => {
    setErrorMessage(null);
    setProcessingFile(true);

    // Common MIME types and extensions
    const allowedNativeTypes = [
      'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/heic', 'image/heif',
      'application/pdf'
    ];

    try {
      if (allowedNativeTypes.includes(file.type)) {
        // Handle PDF and Images (Native AI support)
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          const base64Data = base64String.split(',')[1];
          setSelectedFile({
            name: file.name,
            mimeType: file.type,
            data: base64Data
          });
          setProcessingFile(false);
        };
        reader.readAsDataURL(file);
      } else if (
        file.name.toLowerCase().endsWith('.docx') || 
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        // Handle DOCX
        const zip = new JSZip();
        const content = await zip.loadAsync(file);
        const docXml = await content.file("word/document.xml")?.async("string");
        
        if (docXml) {
          const parser = new DOMParser();
          const xmlDoc = parser.parseFromString(docXml, "text/xml");
          const paragraphs = xmlDoc.getElementsByTagName("w:p");
          let extractedText = "";
          for (let i = 0; i < paragraphs.length; i++) {
            extractedText += paragraphs[i].textContent + "\n";
          }
          
          if (extractedText.trim()) {
            setInputText(prev => prev + (prev ? "\n\n" : "") + `--- Nội dung từ file ${file.name} ---\n` + extractedText);
            setErrorMessage(null);
          } else {
            setErrorMessage("File DOCX không có nội dung văn bản đọc được.");
          }
        }
        setProcessingFile(false);
      } else if (
        file.name.toLowerCase().endsWith('.pptx') || 
        file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      ) {
        // Handle PPTX
        try {
          const zip = new JSZip();
          const content = await zip.loadAsync(file);
          
          // Find all slide XML files
          const slideFiles = Object.keys(content.files).filter(name => name.match(/ppt\/slides\/slide\d+\.xml/));
          
          if (slideFiles.length === 0) {
             setErrorMessage("Không tìm thấy slide nào trong file PPTX này.");
             setProcessingFile(false);
             return;
          }

          // Sort slides roughly by number
          slideFiles.sort((a, b) => {
            const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || "0");
            const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || "0");
            return numA - numB;
          });

          let extractedText = "";
          for (const slideFile of slideFiles) {
            const slideXml = await content.file(slideFile)?.async("string");
            if (slideXml) {
               const parser = new DOMParser();
               const xmlDoc = parser.parseFromString(slideXml, "text/xml");
               const texts = xmlDoc.getElementsByTagName("a:t");
               if (texts.length > 0) {
                   extractedText += `\n--- Slide ${slideFile.match(/\d+/)?.[0]} ---\n`;
                   for (let i = 0; i < texts.length; i++) {
                     extractedText += texts[i].textContent + " ";
                   }
               }
            }
          }

          if (extractedText.trim()) {
            setInputText(prev => prev + (prev ? "\n\n" : "") + `--- Nội dung từ file ${file.name} ---\n` + extractedText);
            setErrorMessage(null);
          } else {
             setErrorMessage("File PPTX không có nội dung văn bản đọc được.");
          }
        } catch (e) {
          console.error("PPTX Error:", e);
          setErrorMessage("Lỗi khi đọc file PPTX. Đảm bảo file không bị hỏng.");
        }
        setProcessingFile(false);
      } else {
        setErrorMessage("Định dạng file không hỗ trợ. Vui lòng upload Ảnh, PDF, Word (.docx) hoặc PowerPoint (.pptx).");
        setProcessingFile(false);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Lỗi khi đọc file. File có thể bị hỏng hoặc được bảo vệ.");
      setProcessingFile(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        processFile(file);
        e.target.value = ''; // Reset input
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setErrorMessage(null);
  };

  // --- Auto Save Logic ---
  const performAutoSave = (data: ChunkingResult) => {
    // Determine title: Use AI provided title, or file name, or default
    let finalTitle = data.title;
    
    if (!finalTitle || finalTitle.length === 0) {
        if (selectedFile) finalTitle = selectedFile.name;
        else if (activeTab === 'url') finalTitle = 'Bài học từ Link';
        else finalTitle = `Bài học ${new Date().toLocaleTimeString('vi-VN')}`;
    }

    const newSession: SavedSession = {
      id: Date.now().toString(),
      title: finalTitle,
      timestamp: Date.now(),
      data: data
    };

    try {
      const existingData = localStorage.getItem('aiedu_library');
      let library: SavedSession[] = [];
      if (existingData) {
          try {
             library = JSON.parse(existingData);
          } catch (e) {
             console.error("Lỗi parse library", e);
             library = [];
          }
      }
      
      const updatedLibrary = [newSession, ...library];
      localStorage.setItem('aiedu_library', JSON.stringify(updatedLibrary));
      console.log("Auto-saved successfully:", finalTitle);
    } catch (error) {
      console.error("Auto-save failed:", error);
      // Optional: Show a subtle toast error
    }
  };

  const handleProcess = async () => {
    setLoading(true);
    setErrorMessage(null);
    
    try {
      let textToProcess = inputText;
      
      if (activeTab === 'url') {
         if (!websiteUrl) return;
         
         const isYoutube = websiteUrl.includes('youtube.com') || websiteUrl.includes('youtu.be');
         
         if (isYoutube) {
           textToProcess = `Đây là một đường dẫn video YouTube: ${websiteUrl}. Hãy phân tích nội dung video này (dựa trên phụ đề, transcript hoặc kiến thức của bạn về video này) để tạo ra bản tóm tắt bài học và flashcards. Nếu không thể truy cập trực tiếp, hãy dựa vào tiêu đề và thông tin từ đường dẫn. \n\n Yêu cầu thêm: ${textToProcess}`;
         } else {
           textToProcess = `Hãy truy cập (nếu có thể) hoặc phân tích nội dung từ đường dẫn sau: ${websiteUrl}. Nếu không thể truy cập trực tiếp, hãy dựa trên thông tin đường dẫn để dự đoán nội dung chính. \n\n ${textToProcess}`;
         }
      }

      if (!textToProcess && !selectedFile) {
        setLoading(false);
        return;
      }

      const data = await generateChunkedKnowledge(textToProcess, selectedFile || undefined);
      
      setResult(data);
      
      // Trigger Auto Save immediately
      performAutoSave(data);

    } catch (error) {
      alert("Có lỗi xảy ra khi xay kiến thức! Vui lòng thử lại.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-8 relative">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-orange-600 flex items-center justify-center gap-2">
          <Brain className="w-8 h-8" />
          Máy Xay Kiến Thức
        </h2>
        <p className="text-gray-600">Biến slide dài ngoằng thành kiến thức "mì ăn liền" trong 1 nốt nhạc.</p>
      </div>

      {!result ? (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-orange-100">
          
          {/* Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-xl">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                activeTab === 'upload' 
                ? 'bg-white text-orange-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Upload size={16} /> Tài liệu / File
            </button>
            <button
              onClick={() => setActiveTab('url')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                activeTab === 'url' 
                ? 'bg-white text-red-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Youtube size={16} /> Website / YouTube
            </button>
          </div>

          <div className="space-y-6">
            
            {activeTab === 'upload' ? (
              <>
                 {/* Drag & Drop Area */}
                 <div 
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-xl transition-all duration-200 ${
                        isDragging ? 'border-orange-500 bg-orange-50 ring-4 ring-orange-100' : 'border-gray-300 bg-gray-50'
                    }`}
                 >
                    {isDragging && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded-xl backdrop-blur-sm">
                            <p className="text-xl font-bold text-orange-500 animate-bounce">Thả file vào đây!</p>
                        </div>
                    )}

                    {!selectedFile ? (
                        <div className="p-8 text-center">
                            <div className="mx-auto w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
                                {processingFile ? (
                                    <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
                                ) : (
                                    <Upload className="w-6 h-6 text-orange-500" />
                                )}
                            </div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-1">
                                {processingFile ? "Đang xử lý..." : "Kéo thả file vào đây"}
                            </h3>
                            <p className="text-gray-500 text-sm mb-4">
                                hoặc click để chọn file từ máy tính
                            </p>
                            <label className="inline-block">
                                <span className={`px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer ${processingFile ? 'opacity-50 pointer-events-none' : ''}`}>
                                    Chọn file
                                </span>
                                <input 
                                    type="file" 
                                    className="hidden" 
                                    accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.docx,.pptx,.doc,.ppt" 
                                    onChange={handleFileChange} 
                                />
                            </label>
                            <p className="text-xs text-gray-400 mt-4">
                                Hỗ trợ: PDF, Ảnh, Word (.docx), PowerPoint (.pptx)
                            </p>
                        </div>
                    ) : (
                        <div className="p-4 flex items-center justify-between bg-orange-50 rounded-xl border-orange-100 m-2">
                             <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-lg shadow-sm">
                                    {selectedFile.mimeType === 'application/pdf' ? (
                                        <FileText className="text-orange-600 w-6 h-6" />
                                    ) : (
                                        <FileCheck className="text-orange-600 w-6 h-6" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800 truncate max-w-[200px] md:max-w-xs">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-xs text-gray-500 uppercase">{selectedFile.mimeType.split('/')[1] || 'FILE'}</p>
                                </div>
                            </div>
                            <button 
                                onClick={removeFile}
                                className="p-2 hover:bg-red-100 rounded-full text-gray-400 hover:text-red-500 transition"
                                title="Xóa file"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    )}
                 </div>
                 
                 {/* Optional Text Input */}
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ghi chú thêm hoặc dán nội dung văn bản (Tùy chọn)
                    </label>
                    <textarea
                      className="w-full h-32 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none bg-white"
                      placeholder="Dán nội dung bổ sung vào đây..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                    ></textarea>
                 </div>
              </>
            ) : (
              /* URL / YouTube Tab */
              <div className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                       Nhập đường dẫn trang web hoặc YouTube
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <LinkIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="url"
                            className="block w-full pl-10 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            placeholder="https://youtube.com/watch?v=... hoặc https://..."
                            value={websiteUrl}
                            onChange={(e) => setWebsiteUrl(e.target.value)}
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-2 italic flex items-center gap-1">
                        <Youtube size={14} className="text-red-500"/>
                        Hỗ trợ link bài viết hoặc video YouTube. AI sẽ cố gắng phân tích nội dung.
                    </p>
                 </div>
                 
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                       Câu hỏi hoặc yêu cầu cụ thể (Tùy chọn)
                    </label>
                    <textarea
                      className="w-full h-32 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none bg-white"
                      placeholder="Ví dụ: Tóm tắt 5 ý chính của video này..."
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                    ></textarea>
                 </div>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="flex items-start gap-2 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100 animate-pulse">
                <FileWarning className="w-5 h-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              onClick={handleProcess}
              disabled={loading || processingFile || (activeTab === 'upload' && !inputText && !selectedFile) || (activeTab === 'url' && !websiteUrl)}
              className={`w-full py-4 rounded-xl font-bold text-white text-lg shadow-md transition-all ${
                loading || processingFile || (activeTab === 'upload' && !inputText && !selectedFile) || (activeTab === 'url' && !websiteUrl)
                  ? 'bg-gray-400 cursor-not-allowed'
                  : activeTab === 'upload' ? 'bg-orange-500 hover:bg-orange-600 hover:shadow-lg transform hover:-translate-y-1' : 'bg-red-600 hover:bg-red-700 hover:shadow-lg transform hover:-translate-y-1'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" /> Đang "xay" dữ liệu...
                </span>
              ) : (
                'Bắt đầu phân tích'
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in pb-12">
          {/* Action Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center bg-orange-50 p-4 rounded-xl border border-orange-100 gap-4">
             <div className="flex items-center gap-2">
                 <div className="bg-green-100 p-2 rounded-full">
                     <CheckCircle size={20} className="text-green-600"/>
                 </div>
                 <div>
                     <span className="text-sm text-gray-600 font-medium block">Đã phân tích xong!</span>
                     <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                        <CloudLightning size={12}/> Đã tự động lưu vào thư viện
                     </span>
                 </div>
             </div>
             
             <div className="flex gap-2">
               {onStartDebate && (
                  <button
                    onClick={() => onStartDebate(result.summary)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold bg-blue-500 text-white hover:bg-blue-600 hover:shadow transition-all"
                  >
                    <MessageCircleQuestion size={18} />
                    Phản biện với Sư phụ
                  </button>
               )}
             </div>
          </div>

          {/* Summary Section */}
          <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-500">
            <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
              <FileText className="text-blue-500" /> Tóm tắt "cực phẩm"
            </h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{result.summary}</p>
          </div>

          {/* Flashcards Section - Click to Flip */}
          <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-green-500">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <BookOpen className="text-green-500" /> Flashcards (Bấm để lật)
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {result.flashcards?.length > 0 ? (
                result.flashcards.map((card, idx) => (
                  <ClickableFlashcard key={idx} data={card} index={idx} />
                ))
              ) : (
                <p className="text-gray-500 text-center col-span-2">Không có flashcard nào được tạo.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => { setResult(null); setInputText(''); setSelectedFile(null); setWebsiteUrl(''); }}
            className="w-full py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition"
          >
            Xay bài khác
          </button>
        </div>
      )}
    </div>
  );
};

export default KnowledgeChunker;