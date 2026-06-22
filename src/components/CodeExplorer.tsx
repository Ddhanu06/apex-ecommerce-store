import React, { useState } from 'react';
import { PHP_CODE_FILES, PhpFile } from '../phpCodeFiles';
import { Folder, Database, FileCode, Check, Copy, Download, BookOpen, Terminal, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CodeExplorer() {
  const [selectedFile, setSelectedFile] = useState<PhpFile>(PHP_CODE_FILES[0]);
  const [copied, setCopied] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = (file: PhpFile) => {
    try {
      const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.path.includes('/') ? file.path.split('/').pop()! : file.path;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setDownloadSuccess(file.path);
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadAll = () => {
    PHP_CODE_FILES.forEach((file, index) => {
      setTimeout(() => {
        handleDownloadFile(file);
      }, index * 200);
    });
  };

  // Group files by category
  const categories: { [key: string]: PhpFile[] } = {
    'Database & Seeders': PHP_CODE_FILES.filter(f => f.category === 'database'),
    'Shared Include Blocks': PHP_CODE_FILES.filter(f => f.category === 'includes'),
    'Customer Portal Pages': PHP_CODE_FILES.filter(f => f.category === 'customer'),
    'Admin Dashboard Components': PHP_CODE_FILES.filter(f => f.category === 'admin'),
    'Information Manuals': PHP_CODE_FILES.filter(f => f.category === 'docs'),
  };

  return (
    <div id="code-explorer-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-2">
      {/* Sidebar: File Catalog */}
      <div id="file-catalog-sidebar" className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 mb-6">
            <Database className="text-indigo-400 w-5 h-5" />
            <h2 className="text-lg font-bold text-white">XAMPP Code Directory</h2>
          </div>

          <div className="space-y-6">
            {Object.keys(categories).map((catName) => (
              <div key={catName}>
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2.5 flex items-center">
                  <Folder className="w-3 h-3 mr-1.5 text-slate-500" />
                  {catName}
                </h3>
                <ul className="space-y-1">
                  {categories[catName].map((file) => {
                    const isSelected = selectedFile.path === file.path;
                    return (
                      <li key={file.path}>
                        <button
                          onClick={() => setSelectedFile(file)}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                          }`}
                        >
                          <span className="truncate flex items-center pr-2">
                            <FileCode className="w-3.5 h-3.5 mr-2 flex-shrink-0" />
                            {file.path}
                          </span>
                          {isSelected && <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 mt-8">
          <button
            onClick={handleDownloadAll}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3.5 px-4 rounded-xl flex items-center justify-center space-x-2 transition shadow-lg"
          >
            <Download className="w-4 h-4" />
            <span>Download All Project Files</span>
          </button>
          <p className="text-[10px] text-slate-500 text-center mt-2.5 leading-normal">
            Triggers a sequential download of your backend architecture for clean placement inside <code className="bg-slate-950 px-1 py-0.5 rounded text-indigo-300 font-bold font-mono">htdocs</code> folders.
          </p>
        </div>
      </div>

      {/* Editor Main Content: Code viewer with line numbers and copy functionality */}
      <div id="code-editor-viewer" className="lg:col-span-8 flex flex-col space-y-6">
        <div className="bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden flex flex-col h-[650px]">
          {/* Editor Header */}
          <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Terminal className="text-indigo-400 w-4 h-4" />
              <div>
                <span className="text-xs font-mono font-bold text-slate-200">{selectedFile.path}</span>
                <p className="text-[10.5px] text-slate-400 mt-0.5 max-w-sm truncate">{selectedFile.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleCopy}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-3.5 py-2 rounded-xl transition flex items-center space-x-2"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>

              <button
                onClick={() => handleDownloadFile(selectedFile)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition flex items-center space-x-2"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Interactive feedback to show successful downloading */}
          <AnimatePresence>
            {downloadSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-400 px-6 py-2 text-xs font-bold font-mono flex items-center space-x-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Downloaded file: "{downloadSuccess}" successfully! Save in root folder.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Code text environment container */}
          <div className="flex-1 overflow-auto font-mono text-xs text-slate-300 p-6 flex leading-normal">
            {/* Simulated Line Numbers */}
            <div className="text-slate-600 select-none text-right pr-4 border-r border-slate-800 mr-4 space-y-1">
              {selectedFile.content.split('\n').map((_, index) => (
                <div key={index + 1}>{index + 1}</div>
              ))}
            </div>
            {/* Code string layout */}
            <pre className="flex-1 overflow-x-auto text-slate-100 whitespace-pre text-left">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        </div>

        {/* Informative installation dashboard at bottom */}
        <div className="bg-slate-50 border border-slate-200/60 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center space-x-2.5 mb-4">
            <BookOpen className="text-indigo-600 w-5 h-5" />
            <h3 className="font-bold text-slate-900">How to Setup the Entire Database in under 60-seconds</h3>
          </div>
          <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2 leading-relaxed">
            <li>Open the <strong>XAMPP Control Panel</strong> on your desktop and launch <strong>Apache</strong> and <strong>MySQL</strong>.</li>
            <li>Download the SQL file using the sidebar panel above: <code className="bg-white border border-slate-200 text-indigo-600 px-1.5 py-0.5 rounded font-mono font-bold">database.sql</code>.</li>
            <li>In your web browser, explore <code className="bg-white border border-slate-200 text-indigo-600 px-1.5 py-0.5 rounded font-mono font-bold">http://localhost/phpmyadmin</code>.</li>
            <li>Click the top-level <strong>Import</strong> tab. Browse and upload the downloaded <code className="bg-white border border-slate-200 text-indigo-600 px-1.5 py-0.5 rounded font-mono font-bold">database.sql</code> file, then submit the request.</li>
            <li>XAMPP will automatically create the database <code className="bg-white border border-slate-200 text-indigo-600 px-1.5 py-0.5 rounded font-mono font-semibold">apex_store_db</code>, set up all structures, and seed default items!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
