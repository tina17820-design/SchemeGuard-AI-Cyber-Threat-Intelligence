import { useState, useRef } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldAlert, Loader2, Copy, Download, AlertTriangle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const DetectionLayout = ({ title, subtitle, icon: Icon, type, placeholder, theme, toggleTheme }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.post('/detection/analyze', { input, type });
      setResult(data.data);
      if (data.data.result === 'FAKE') toast.error('Threat Detected!');
      else if (data.data.result === 'SUSPICIOUS') toast('Suspicious Content', { icon: '⚠️' });
      else toast.success('Content looks safe');
      setInput('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `SchemeGuard Report\nResult: ${result.result}\nConfidence: ${result.confidence}%\nSummary: ${result.summary}`;
    navigator.clipboard.writeText(text);
    toast.success('Result copied to clipboard');
  };

  const handleDownload = async () => {
    if (!resultRef.current) return;
    try {
      const canvas = await html2canvas(resultRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`SchemeGuard_${type}_Report.pdf`);
      toast.success('Report downloaded');
    } catch (err) {
      toast.error('Failed to generate PDF');
    }
  };

  const getResultColor = (res) => {
    if (res === 'FAKE') return 'text-red-500 border-red-500 bg-red-500/10';
    if (res === 'SUSPICIOUS') return 'text-amber-500 border-amber-500 bg-amber-500/10';
    return 'text-emerald-500 border-emerald-500 bg-emerald-500/10';
  };

  const getMeterColor = (score) => {
    if (score >= 65) return 'bg-red-500';
    if (score >= 35) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0f19] transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center space-x-4 border-b border-gray-200 dark:border-gray-800 pb-6">
              <div className="p-4 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/50">
                <Icon size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wider">{title}</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{subtitle}</p>
              </div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
            >
              <form onSubmit={handleAnalyze} className="space-y-4">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Target Input</label>
                <div className="flex gap-4 flex-col md:flex-row">
                  <textarea
                    required
                    rows={type === 'url' ? 1 : 4}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none font-mono text-sm"
                    placeholder={placeholder}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-70 md:w-48 cursor-pointer"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : <ShieldCheck size={20} />}
                    {loading ? 'Scanning' : 'Scan Now'}
                  </button>
                </div>
              </form>
            </motion.div>

            {result && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                ref={resultRef}
                className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-8 shadow-sm relative overflow-hidden"
              >
                {/* Decorative corner */}
                <div className={`absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 ${result.result === 'FAKE' ? 'border-red-500' : result.result === 'SUSPICIOUS' ? 'border-amber-500' : 'border-emerald-500'} m-4`} />

                <div className="flex justify-between items-start mb-8 border-b border-gray-200 dark:border-gray-800 pb-6">
                  <div>
                    <h2 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-2">Analysis Complete</h2>
                    <div className={`inline-flex items-center px-4 py-2 border font-black uppercase tracking-widest text-lg ${getResultColor(result.result)}`}>
                      {result.result === 'FAKE' ? <ShieldAlert className="mr-2" /> : result.result === 'SUSPICIOUS' ? <AlertTriangle className="mr-2" /> : <CheckCircle2 className="mr-2" />}
                      {result.result}
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button onClick={handleCopy} className="p-2 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors cursor-pointer" title="Copy Report">
                      <Copy size={20} />
                    </button>
                    <button onClick={handleDownload} className="p-2 border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors cursor-pointer" title="Download PDF">
                      <Download size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Risk Meter</h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Threat Score: {result.score}/100</span>
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Confidence: {result.confidence}%</span>
                    </div>
                    <div className="h-4 w-full bg-gray-200 dark:bg-gray-800 overflow-hidden border border-gray-300 dark:border-gray-700">
                      <div className={`h-full ${getMeterColor(result.score)} transition-all duration-1000`} style={{ width: `${result.score}%` }} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Executive Summary</h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">{result.summary}</p>
                  </div>
                </div>

                {result.reasons && result.reasons.length > 0 && (
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Technical Findings</h3>
                    <ul className="space-y-2">
                      {result.reasons.map((reason, idx) => (
                        <li key={idx} className="flex items-start space-x-3 text-sm text-gray-700 dark:text-gray-300 p-3 bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800">
                          <span className="text-indigo-500 mt-0.5">▸</span>
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DetectionLayout;
