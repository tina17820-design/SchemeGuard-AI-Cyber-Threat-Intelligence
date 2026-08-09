import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { ShieldCheck, Server, Database, Code, Shield } from 'lucide-react';

const About = ({ toggleTheme, theme }) => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0b0f19] transition-colors">
      <Navbar toggleTheme={toggleTheme} theme={theme} />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 md:p-10 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-wider">About Platform</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Final Year Engineering Project Documentation</p>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-8 shadow-sm">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-16 h-16 bg-indigo-600 flex items-center justify-center">
                  <ShieldCheck className="text-white w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-widest">SchemeGuard</h2>
                  <p className="text-indigo-600 dark:text-indigo-400 font-bold tracking-widest uppercase text-xs mt-1">v2.0 Cyber Security Edition</p>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-200 dark:border-gray-800 pb-2">Project Purpose</h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                    SchemeGuard is a comprehensive cyber fraud detection platform designed to protect users from modern social engineering attacks, phishing URLs, fake job offers, and fraudulent government schemes. Built as a Final Year Engineering Project, it implements a highly scalable MERN stack architecture with a modular threat scoring engine.
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-200 dark:border-gray-800 pb-2">SDG Relevance</h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                    This project aligns with <strong>SDG 16 (Peace, Justice and Strong Institutions)</strong> by providing tools to combat cyber fraud, identity theft, and institutional spoofing, thereby promoting a safe and secure digital society.
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4 border-b border-gray-200 dark:border-gray-800 pb-2">Technology Stack</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800">
                      <Code className="text-indigo-500" />
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white uppercase tracking-widest text-xs">Frontend</div>
                        <div className="text-sm text-gray-500">React, Vite, Tailwind v4</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800">
                      <Server className="text-indigo-500" />
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white uppercase tracking-widest text-xs">Backend</div>
                        <div className="text-sm text-gray-500">Node.js, Express REST API</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800">
                      <Database className="text-indigo-500" />
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white uppercase tracking-widest text-xs">Database</div>
                        <div className="text-sm text-gray-500">MongoDB, Mongoose</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-[#0b0f19] border border-gray-200 dark:border-gray-800">
                      <Shield className="text-indigo-500" />
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white uppercase tracking-widest text-xs">Security</div>
                        <div className="text-sm text-gray-500">JWT, Bcrypt, Helmet, Rate Limiter</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3 border-b border-gray-200 dark:border-gray-800 pb-2">Future Scope</h3>
                  <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-2">
                    <li>Integration of AI/ML models (NLP) for zero-day threat detection.</li>
                    <li>Automated web scraping to verify government schemes in real-time.</li>
                    <li>Browser extension implementation for passive URL scanning.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
export default About;
