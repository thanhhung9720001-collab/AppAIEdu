import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, RegisteredUser } from '../types';
import { GraduationCap, Mail, ScanFace, Loader2, CheckCircle, AlertCircle, Camera, User, Lock, CreditCard, ArrowRight, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLogin: (user: UserProfile) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Form States
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Face ID States
  const [useFaceId, setUseFaceId] = useState(false);
  const [faceStatus, setFaceStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  // --- Registration Logic ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Basic Validation
    if (!formData.name || !formData.studentId || !formData.email || !formData.password) {
        setError("Vui lòng điền đầy đủ thông tin.");
        setIsLoading(false);
        return;
    }
    if (formData.password !== formData.confirmPassword) {
        setError("Mật khẩu xác nhận không khớp.");
        setIsLoading(false);
        return;
    }
    if (!formData.email.endsWith('@fpt.edu.vn') && !formData.email.endsWith('@gmail.com')) {
         // Loose validation for demo
    }

    // Check LocalStorage
    const existingUsers: RegisteredUser[] = JSON.parse(localStorage.getItem('aiedu_users') || '[]');
    if (existingUsers.find(u => u.email === formData.email || u.studentId === formData.studentId)) {
        setError("Email hoặc MSSV đã tồn tại.");
        setIsLoading(false);
        return;
    }

    // Create User
    const newUser: RegisteredUser = {
        id: Date.now().toString(),
        name: formData.name,
        email: formData.email,
        studentId: formData.studentId,
        password: formData.password,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=f97316&color=fff`
    };

    // Save
    localStorage.setItem('aiedu_users', JSON.stringify([...existingUsers, newUser]));

    // Simulate Network Delay then Auto Login
    setTimeout(() => {
        onLogin({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            studentId: newUser.studentId,
            avatar: newUser.avatar,
            loginMethod: 'email'
        });
        setIsLoading(false);
    }, 1000);
  };

  // --- Login Logic (Email/Pass) ---
  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    setTimeout(() => {
        const existingUsers: RegisteredUser[] = JSON.parse(localStorage.getItem('aiedu_users') || '[]');
        const user = existingUsers.find(u => u.email === formData.email && u.password === formData.password);

        if (user) {
            onLogin({
                id: user.id,
                name: user.name,
                email: user.email,
                studentId: user.studentId,
                avatar: user.avatar,
                loginMethod: 'email'
            });
        } else {
            // Backdoor for demo/testing if empty
            if (formData.email === 'demo@fpt.edu.vn' && formData.password === '123456') {
                 onLogin({
                    id: 'demo', 
                    name: 'Sinh viên Demo', 
                    email: 'demo@fpt.edu.vn', 
                    studentId: 'PH12345',
                    avatar: 'https://ui-avatars.com/api/?name=Demo&background=random', 
                    loginMethod: 'email'
                 });
            } else {
                setError("Email hoặc mật khẩu không chính xác.");
            }
        }
        setIsLoading(false);
    }, 1000);
  };

  // --- Google Login Simulation ---
  const handleGoogleLogin = () => {
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      onLogin({
        id: 'google_user_' + Date.now(),
        name: 'Nguyễn Văn Google',
        email: 'poly.google@fpt.edu.vn',
        studentId: 'PH' + Math.floor(Math.random() * 90000 + 10000), // Mock Student ID
        avatar: 'https://ui-avatars.com/api/?name=Google+User&background=4285F4&color=fff',
        loginMethod: 'google'
      });
      setIsLoading(false);
    }, 1500);
  };

  // --- Face ID Logic ---
  const startCamera = async () => {
    try {
      setFaceStatus('scanning');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Simulate Face Analysis
      setTimeout(() => {
        setFaceStatus('success');
        
        // Stop camera
        stream.getTracks().forEach(track => track.stop());
        
        // Login after success animation
        setTimeout(() => {
            onLogin({
                id: 'face_user_' + Date.now(),
                name: 'Nguyễn Văn FaceID',
                email: 'poly.face@fpt.edu.vn',
                studentId: 'PH' + Math.floor(Math.random() * 90000 + 10000), // Mock Student ID
                avatar: 'https://ui-avatars.com/api/?name=Face+ID&background=22c55e&color=fff',
                loginMethod: 'face'
            });
        }, 1000);
      }, 3000); // Scan for 3 seconds

    } catch (err) {
      console.error("Camera error:", err);
      setFaceStatus('error');
    }
  };

  useEffect(() => {
    if (useFaceId && faceStatus === 'idle') {
        startCamera();
    }
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [useFaceId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row overflow-hidden relative min-h-[600px]">
        
        {/* Left Side: Brand & Info (Hidden on mobile) */}
        <div className={`hidden md:flex flex-col justify-between p-10 w-1/2 text-white transition-all duration-500 ${isRegistering ? 'bg-gray-900' : 'bg-orange-600'}`}>
           <div>
              <div className="flex items-center gap-3 mb-6">
                 <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                    <GraduationCap className="w-8 h-8 text-white" />
                 </div>
                 <span className="text-2xl font-bold">AIEdu Poly</span>
              </div>
              <h2 className="text-4xl font-bold mb-4">
                {isRegistering ? "Gia nhập cộng đồng" : "Chào mừng trở lại!"}
              </h2>
              <p className="opacity-90 leading-relaxed">
                {isRegistering 
                    ? "Tạo tài khoản ngay để lưu trữ bài học, flashcard và lộ trình học tập cá nhân hóa."
                    : "Đăng nhập để tiếp tục hành trình chinh phục kiến thức với trợ lý AI."
                }
              </p>
           </div>
           
           <div className="space-y-4">
               <div className="flex items-center gap-3 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                   <div className="bg-green-400 w-2 h-2 rounded-full animate-pulse"></div>
                   <span className="text-sm font-medium">Hơn 5,000 sinh viên đang online</span>
               </div>
           </div>
        </div>

        {/* Right Side: Forms */}
        <div className="w-full md:w-1/2 p-8 md:p-12 relative flex flex-col justify-center bg-white">
            
            {/* Mobile Header (Visible only on mobile) */}
            <div className="md:hidden text-center mb-8">
                <div className="inline-block bg-orange-100 p-3 rounded-full mb-3">
                     <GraduationCap className="w-8 h-8 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">AIEdu Poly</h2>
            </div>

            {useFaceId ? (
                /* Face ID View */
                <div className="flex flex-col items-center justify-center animate-fade-in py-10">
                    <div className="relative w-56 h-56 bg-black rounded-full overflow-hidden mb-6 border-4 border-orange-100 shadow-inner">
                        <video 
                            ref={videoRef} 
                            autoPlay 
                            muted 
                            playsInline 
                            className={`w-full h-full object-cover transform scale-x-[-1] ${faceStatus === 'success' ? 'opacity-50' : 'opacity-100'}`} 
                        />
                        {faceStatus === 'scanning' && (
                            <>
                                <div className="absolute inset-0 bg-scan-line z-10 opacity-50"></div>
                                <div className="absolute inset-0 border-4 border-orange-500/50 rounded-full animate-pulse"></div>
                            </>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center z-20">
                             {faceStatus === 'idle' && <Camera className="text-white/50 w-12 h-12" />}
                             {faceStatus === 'success' && (
                                 <div className="bg-green-500 p-3 rounded-full animate-bounce">
                                     <CheckCircle className="text-white w-8 h-8" />
                                 </div>
                             )}
                             {faceStatus === 'error' && (
                                <div className="bg-red-500 p-3 rounded-full">
                                    <AlertCircle className="text-white w-8 h-8" />
                                </div>
                             )}
                        </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {faceStatus === 'scanning' ? 'Đang quét...' : faceStatus === 'success' ? 'Thành công!' : 'Lỗi Camera'}
                    </h3>
                    <button 
                        onClick={() => { setUseFaceId(false); setFaceStatus('idle'); }}
                        className="text-orange-600 font-medium hover:underline text-sm"
                    >
                        Quay lại đăng nhập thường
                    </button>
                </div>
            ) : (
                /* Form View */
                <div className="animate-fade-in">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-800">
                            {isRegistering ? "Đăng ký tài khoản" : "Đăng nhập"}
                        </h2>
                        {!isRegistering && (
                             <button 
                                onClick={() => setUseFaceId(true)}
                                className="p-2 bg-orange-50 text-orange-600 rounded-lg hover:bg-orange-100 transition"
                                title="Đăng nhập bằng khuôn mặt"
                             >
                                <ScanFace size={24} />
                             </button>
                        )}
                    </div>

                    <form onSubmit={isRegistering ? handleRegister : handleEmailLogin} className="space-y-4">
                        
                        {isRegistering && (
                            <>
                                <div className="relative">
                                    <User className="absolute top-3.5 left-3.5 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        name="name"
                                        placeholder="Họ và tên" 
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition outline-none"
                                    />
                                </div>
                                <div className="relative">
                                    <CreditCard className="absolute top-3.5 left-3.5 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        name="studentId"
                                        placeholder="Mã số sinh viên (VD: PH12345)" 
                                        value={formData.studentId}
                                        onChange={handleInputChange}
                                        className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition outline-none"
                                    />
                                </div>
                            </>
                        )}

                        <div className="relative">
                            <Mail className="absolute top-3.5 left-3.5 text-gray-400 w-5 h-5" />
                            <input 
                                type="email" 
                                name="email"
                                placeholder="Email (@fpt.edu.vn)" 
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition outline-none"
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute top-3.5 left-3.5 text-gray-400 w-5 h-5" />
                            <input 
                                type={showPassword ? "text" : "password"} 
                                name="password"
                                placeholder="Mật khẩu" 
                                value={formData.password}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition outline-none"
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute top-3.5 right-3.5 text-gray-400 hover:text-gray-600"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {isRegistering && (
                            <div className="relative">
                                <Lock className="absolute top-3.5 left-3.5 text-gray-400 w-5 h-5" />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="confirmPassword"
                                    placeholder="Nhập lại mật khẩu" 
                                    value={formData.confirmPassword}
                                    onChange={handleInputChange}
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white transition outline-none"
                                />
                            </div>
                        )}

                        {error && (
                            <div className="text-red-500 text-sm flex items-center gap-1 bg-red-50 p-2 rounded-lg">
                                <AlertCircle size={14} /> {error}
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transform transition hover:-translate-y-1 flex items-center justify-center gap-2 ${isRegistering ? 'bg-gray-800 hover:bg-gray-900' : 'bg-orange-600 hover:bg-orange-700'}`}
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <ArrowRight size={20} />}
                            {isRegistering ? "Đăng ký ngay" : "Đăng nhập"}
                        </button>
                    </form>

                    <div className="my-6 flex items-center text-gray-400 text-xs uppercase font-medium">
                        <div className="flex-1 border-t border-gray-200"></div>
                        <span className="px-4">Hoặc tiếp tục với</span>
                        <div className="flex-1 border-t border-gray-200"></div>
                    </div>

                    <button 
                        onClick={handleGoogleLogin}
                        className="w-full py-3 border border-gray-200 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-50 transition font-medium text-gray-700"
                    >
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                        Google FPT
                    </button>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-gray-500">
                            {isRegistering ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
                        </span>
                        <button 
                            onClick={() => { setIsRegistering(!isRegistering); setError(null); }}
                            className="font-bold text-orange-600 hover:underline"
                        >
                            {isRegistering ? "Đăng nhập" : "Đăng ký ngay"}
                        </button>
                    </div>
                </div>
            )}
        </div>

        <style>{`
        .bg-scan-line {
            background: linear-gradient(to bottom, transparent, rgba(34, 197, 94, 0.5), transparent);
            background-size: 100% 50%;
            animation: scan 2s linear infinite;
        }
        @keyframes scan {
            0% { transform: translateY(-100%); }
            100% { transform: translateY(100%); }
        }
        `}</style>
      </div>
    </div>
  );
};

export default Login;