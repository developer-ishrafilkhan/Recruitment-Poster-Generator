
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import type { CompanySettings, PosterContent, Job } from './types';
import { PosterPreview } from './components/PosterPreview';
import { TrashIcon, PlusCircleIcon } from './components/icons';

// Fix: Augment the global Window interface to include properties for CDN libraries (htmlToImage, jspdf) to resolve TypeScript errors.
// TypeScript declarations for CDN libraries
declare global {
  interface Window {
    htmlToImage: any;
    jspdf: any;
  }
}

const initialJobs: Job[] = [
  { id: 1, position: 'FABRICATOR - PIPE', qty: '50', salary: '1300-1500' },
  { id: 2, position: 'FABRICATOR - STRUCTURAL', qty: '50', salary: '1300-1500' },
  { id: 3, position: 'FITTER-MILL WRIGHT', qty: '30', salary: 'NEGOTIABLE' },
  { id: 4, position: 'FITTER-PIPE', qty: '100', salary: '1200-1400' },
  { id: 5, position: 'FITTER-STRUCTURAL', qty: '100', salary: 'NEGOTIABLE' },
  { id: 6, position: 'FOREMAN-MECHANICAL', qty: '44', salary: 'NEGOTIABLE' },
];

const initialCompanySettings: CompanySettings = {
  logo: null,
  footerLogo: null,
  name: 'Sky World Bokaro',
  tagline: 'MANPOWER CONSULTANCY',
  address: 'Plot No - KD/7, Second Floor, Near Honda Showroom Sector-4, Bokaro, Dist Bokaro-827004',
  contacts: ['8877608888', '88776 07777', '87974 70876', '62006 82335'],
  website: 'www.skyworldbokaro.com',
  emails: ['Nasir.hrsteelcvs@gmail.com', 'skyworldbokaro@gmail.com'],
};

const initialPosterContent: PosterContent = {
  flag: null,
  urgentRequirementText: '!! URGENT REQUIREMENT FOR !!',
  companyFor: 'General International - Dubai',
  interviewType: 'Face to Face Client Interview at our office Bokaro',
  interviewDate: '21 September, 2025',
  cvContact: '+91 8877607777',
  jobs: initialJobs,
  extraNotes: [
    'DUTY: 8 HOURS DUTY + OT',
    'FREE FOOD, ACCOMMODATION & TRANSPORTATION',
    'ACCOMMODATION, MEDICAL & TRANSPORTATION PROVIDED BY COMPANY',
    'APPROVED BY MINISTER OF EXTERNAL AFFAIRS, GOVT. OF INDIA'
  ],
};

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <input {...props} className="mt-1 block w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-white" />
    </div>
);

const App: React.FC = () => {
  const [settings, setSettings] = useState<CompanySettings>(initialCompanySettings);
  const [content, setContent] = useState<PosterContent>(initialPosterContent);
  const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [footerLogoPreview, setFooterLogoPreview] = useState<string | null>(null);
  const [flagPreview, setFlagPreview] = useState<string | null>(null);
  
  const posterRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isGeneratingColors, setIsGeneratingColors] = useState(false);
  const [librariesLoaded, setLibrariesLoaded] = useState(false);

  useEffect(() => {
    const loadScript = (src: string) => {
        return new Promise<void>((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Script load error for ${src}`));
            document.head.appendChild(script);
        });
    };

    const loadLibraries = async () => {
        try {
            await Promise.all([
                loadScript('https://cdnjs.cloudflare.com/ajax/libs/html-to-image/1.11.11/html-to-image.min.js'),
                loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
            ]);
            setLibrariesLoaded(true);
        } catch (error) {
            console.error('Failed to load export libraries:', error);
            alert('Could not load export functionality. Please check your connection and refresh.');
        }
    };

    loadLibraries();
  }, []);

  const [colorTheme, setColorTheme] = useState({
    primary: '#002060', // Dark Navy Blue
    secondary: '#FFFFFF', // White
    accent: '#C00000', // Red for text
    textLight: '#FFFFFF',
    textDark: '#000000',
    tableHeader: '#062D5F',
    tableHeaderText: '#FFFFFF',
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileType: 'logo' | 'footerLogo' | 'flag') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (fileType === 'logo') {
            setSettings(prev => ({ ...prev, logo: file }));
            setLogoPreview(result);
        } else if (fileType === 'footerLogo') {
            setSettings(prev => ({ ...prev, footerLogo: file }));
            setFooterLogoPreview(result);
        } else if (fileType === 'flag') {
            setContent(prev => ({ ...prev, flag: file }));
            setFlagPreview(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSettingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleContactChange = (index: number, value: string) => {
    const newContacts = [...settings.contacts];
    newContacts[index] = value;
    setSettings(prev => ({ ...prev, contacts: newContacts }));
  };
  
  const addContact = () => setSettings(prev => ({...prev, contacts: [...prev.contacts, '']}));
  const removeContact = (index: number) => setSettings(prev => ({...prev, contacts: prev.contacts.filter((_, i) => i !== index)}));

  const handleEmailChange = (index: number, value: string) => {
    const newEmails = [...settings.emails];
    newEmails[index] = value;
    setSettings(prev => ({ ...prev, emails: newEmails }));
  };
  
  const addEmail = () => setSettings(prev => ({...prev, emails: [...prev.emails, '']}));
  const removeEmail = (index: number) => setSettings(prev => ({...prev, emails: prev.emails.filter((_, i) => i !== index)}));

  const handleContentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setContent(prev => ({ ...prev, [name]: value }));
  };

  const handleJobChange = (id: number, field: keyof Omit<Job, 'id'>, value: string) => {
    setContent(prev => ({
      ...prev,
      jobs: prev.jobs.map(job => job.id === id ? { ...job, [field]: value } : job)
    }));
  };
  
  const addJob = () => {
      const newJob: Job = {id: Date.now(), position: '', qty: '', salary: ''};
      setContent(prev => ({...prev, jobs: [...prev.jobs, newJob]}));
  }

  const removeJob = (id: number) => setContent(prev => ({...prev, jobs: prev.jobs.filter(job => job.id !== id)}));
  
  const handleExtraNoteChange = (index: number, value: string) => {
    const newNotes = [...content.extraNotes];
    newNotes[index] = value;
    setContent(prev => ({ ...prev, extraNotes: newNotes }));
  };

  const addExtraNote = () => setContent(prev => ({ ...prev, extraNotes: [...prev.extraNotes, ''] }));
  const removeExtraNote = (index: number) => setContent(prev => ({ ...prev, extraNotes: prev.extraNotes.filter((_, i) => i !== index) }));

  const exportPoster = useCallback(async (format: 'png' | 'jpeg' | 'pdf') => {
    if (!posterRef.current) {
        alert('Poster element not found.');
        return;
    }
    const posterElement = posterRef.current;
    if (!window.htmlToImage) {
        console.error('htmlToImage library is not loaded yet.');
        alert('Could not export: rendering library not ready.');
        return;
    }

    setIsExporting(true);

    try {
        const options = { quality: 0.98, pixelRatio: 3 };

        if (format === 'png' || format === 'jpeg') {
            const dataUrl = format === 'png'
                ? await window.htmlToImage.toPng(posterElement, options)
                : await window.htmlToImage.toJpeg(posterElement, options);
            
            const link = document.createElement('a');
            link.download = `recruitment-poster.${format}`;
            link.href = dataUrl;
            link.click();
        } else if (format === 'pdf') {
            if (!window.jspdf) {
                console.error('jspdf library is not loaded yet.');
                alert('Could not export: PDF library not ready.');
                setIsExporting(false);
                return;
            }

            const dataUrl = await window.htmlToImage.toPng(posterElement, options);
            const { jsPDF } = window.jspdf;

            const width = posterElement.offsetWidth;
            const height = posterElement.offsetHeight;

            const pdf = new jsPDF({
                orientation: width > height ? 'landscape' : 'portrait',
                unit: 'px',
                format: [width, height]
            });

            pdf.addImage(dataUrl, 'PNG', 0, 0, width, height);
            pdf.save('recruitment-poster.pdf');
        }
    } catch (error) {
        console.error('Oops, something went wrong!', error);
        alert('Could not export poster. See console for details.');
    } finally {
        setIsExporting(false);
    }
  }, []);
  
  const generateColorTheme = async () => {
    setIsGeneratingColors(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Generate a professional and harmonious color palette for a recruitment poster. Provide hex codes for: primary (dark blue), secondary (white), accent (red), textLight, textDark, tableHeader, and tableHeaderText.",
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        primary: { type: Type.STRING, description: "Primary color for borders and headers. Should be a strong, professional color like navy blue." },
                        secondary: { type: Type.STRING, description: "Background color of the main content area. Usually white or a very light color." },
                        accent: { type: Type.STRING, description: "Accent color for important text like date or contact. Should be a strong red." },
                        textLight: { type: Type.STRING, description: "Text color for dark backgrounds (like on primary color)." },
                        textDark: { type: Type.STRING, description: "Text color for light backgrounds (like on secondary color)." },
                        tableHeader: { type: Type.STRING, description: "Background color for the table header." },
                        tableHeaderText: { type: Type.STRING, description: "Text color for the table header." },
                    }
                }
            }
        });
        const newTheme = JSON.parse(response.text);
        setColorTheme(newTheme);
    } catch (error) {
        console.error("AI color generation failed:", error);
        alert("Failed to generate a new color theme. Please try again.");
    } finally {
        setIsGeneratingColors(false);
    }
};

const TabButton: React.FC<{label: string; isActive: boolean; onClick: () => void;}> = ({label, isActive, onClick}) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-300 ${isActive ? 'bg-slate-700/50 text-white border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}>
        {label}
    </button>
)

  return (
    <div className="flex flex-col lg:flex-row min-h-screen font-sans text-gray-200">
      <div className="w-full lg:w-1/2 p-6 overflow-y-auto bg-slate-800" style={{maxHeight: '100vh'}}>
        <h1 className="text-3xl font-bold text-white mb-6">Recruitment Poster Generator</h1>
        
        <div className="border-b border-slate-700 mb-6">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                <TabButton label="Poster Content" isActive={activeTab === 'content'} onClick={() => setActiveTab('content')} />
                <TabButton label="Company Settings" isActive={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            </nav>
        </div>

        {activeTab === 'settings' && (
          <div className="p-4 bg-slate-700/50 rounded-xl space-y-4 animate-[fadeIn_0.5s_ease-in-out]">
            <h2 className="text-xl font-semibold border-b border-slate-600 pb-2 text-white">Company Settings</h2>
            <InputField label="Company Name" name="name" value={settings.name} onChange={handleSettingChange} />
            <InputField label="Tagline" name="tagline" value={settings.tagline} onChange={handleSettingChange} />
            <InputField label="Website" name="website" value={settings.website} onChange={handleSettingChange} />
            <InputField label="Address" name="address" value={settings.address} onChange={handleSettingChange} />
            
            <div>
              <label className="block text-sm font-medium text-gray-400">Email Addresses</label>
              {settings.emails.map((email, index) => (
                  <div key={index} className="flex items-center mt-1">
                      <input type="email" value={email} onChange={(e) => handleEmailChange(index, e.target.value)} className="flex-grow px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm text-white" />
                      <button onClick={() => removeEmail(index)} className="ml-2 text-red-400 hover:text-red-300 transition-colors"><TrashIcon className="w-5 h-5"/></button>
                  </div>
              ))}
              <button onClick={addEmail} className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 flex items-center transition-colors"><PlusCircleIcon className="w-4 h-4 mr-1"/> Add Email</button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400">Contact Numbers</label>
              {settings.contacts.map((contact, index) => (
                  <div key={index} className="flex items-center mt-1">
                      <input type="text" value={contact} onChange={(e) => handleContactChange(index, e.target.value)} className="flex-grow px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm text-white" />
                      <button onClick={() => removeContact(index)} className="ml-2 text-red-400 hover:text-red-300 transition-colors"><TrashIcon className="w-5 h-5"/></button>
                  </div>
              ))}
              <button onClick={addContact} className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 flex items-center transition-colors"><PlusCircleIcon className="w-4 h-4 mr-1"/> Add Contact</button>
            </div>
            <InputField label="Company Logo (Footer)" type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'footerLogo')} />
          </div>
        )}

        {activeTab === 'content' && (
          <div className="p-4 bg-slate-700/50 rounded-xl space-y-4 animate-[fadeIn_0.5s_ease-in-out]">
            <h2 className="text-xl font-semibold border-b border-slate-600 pb-2 text-white">Poster Content</h2>
            <InputField label="Country Flag" type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'flag')} />
            <InputField label="Urgent Requirement Text" name="urgentRequirementText" value={content.urgentRequirementText} onChange={handleContentChange} />
            <InputField label="Company For" name="companyFor" value={content.companyFor} onChange={handleContentChange} />
            <InputField label="Interview Details" name="interviewType" value={content.interviewType} onChange={handleContentChange} />
            <InputField label="Interview Date" name="interviewDate" value={content.interviewDate} onChange={handleContentChange} />
            <InputField label="CV Contact" name="cvContact" value={content.cvContact} onChange={handleContentChange} />
            
            <div>
               <h3 className="text-lg font-medium text-gray-300">Job Listings</h3>
               <div className="space-y-2 mt-2">
                   {content.jobs.map((job) => (
                       <div key={job.id} className="grid grid-cols-12 gap-2 items-center p-2 bg-slate-800 rounded-lg">
                           <input placeholder="Position" value={job.position} onChange={(e) => handleJobChange(job.id, 'position', e.target.value)} className="col-span-5 px-2 py-1 bg-slate-900 border border-slate-700 rounded-md text-white"/>
                           <input placeholder="Qty" value={job.qty} onChange={(e) => handleJobChange(job.id, 'qty', e.target.value)} className="col-span-2 px-2 py-1 bg-slate-900 border border-slate-700 rounded-md text-white"/>
                           <input placeholder="Salary" value={job.salary} onChange={(e) => handleJobChange(job.id, 'salary', e.target.value)} className="col-span-4 px-2 py-1 bg-slate-900 border border-slate-700 rounded-md text-white"/>
                           <button onClick={() => removeJob(job.id)} className="col-span-1 text-red-400 hover:text-red-300 justify-self-center transition-colors"><TrashIcon className="w-5 h-5"/></button>
                       </div>
                   ))}
               </div>
               <button onClick={addJob} className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 flex items-center transition-colors"><PlusCircleIcon className="w-4 h-4 mr-1"/> Add Job</button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-400">Footer Banners & Notes</label>
              {content.extraNotes.map((note, index) => (
                  <div key={index} className="flex items-center mt-1">
                      <input type="text" value={note} onChange={(e) => handleExtraNoteChange(index, e.target.value)} className="flex-grow px-3 py-2 bg-slate-900 border border-slate-700 rounded-md shadow-sm text-white" />
                      <button onClick={() => removeExtraNote(index)} className="ml-2 text-red-400 hover:text-red-300 transition-colors"><TrashIcon className="w-5 h-5"/></button>
                  </div>
              ))}
              <button onClick={addExtraNote} className="mt-2 text-sm text-indigo-400 hover:text-indigo-300 flex items-center transition-colors"><PlusCircleIcon className="w-4 h-4 mr-1"/> Add Note</button>
            </div>
          </div>
        )}
      </div>

      <div className="w-full lg:w-1/2 p-6 flex flex-col items-center justify-center bg-slate-900">
        <div className="transform scale-[0.85] origin-top">
          <PosterPreview ref={posterRef} settings={settings} content={content} flagPreview={flagPreview} footerLogoPreview={footerLogoPreview} colorTheme={colorTheme} />
        </div>
        <div className="mt-8 flex space-x-2 flex-wrap justify-center">
            <button onClick={() => exportPoster('png')} disabled={isExporting || !librariesLoaded} className="px-5 py-2.5 font-semibold rounded-lg shadow-md text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all duration-300 mb-2">
                {isExporting ? 'Exporting...' : !librariesLoaded ? 'Loading...' : 'Export PNG'}
            </button>
            <button onClick={() => exportPoster('jpeg')} disabled={isExporting || !librariesLoaded} className="px-5 py-2.5 font-semibold rounded-lg shadow-md text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all duration-300 mb-2">
                {isExporting ? 'Exporting...' : !librariesLoaded ? 'Loading...' : 'Export JPG'}
            </button>
            <button onClick={() => exportPoster('pdf')} disabled={isExporting || !librariesLoaded} className="px-5 py-2.5 font-semibold rounded-lg shadow-md text-white bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all duration-300 mb-2">
                {isExporting ? 'Exporting...' : !librariesLoaded ? 'Loading...' : 'Export PDF'}
            </button>
            <button onClick={generateColorTheme} disabled={isGeneratingColors} className="px-5 py-2.5 font-semibold rounded-lg shadow-md text-white bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed transition-all duration-300 mb-2">
                {isGeneratingColors ? 'Generating...' : '🎨 Generate Colors with AI'}
            </button>
        </div>
      </div>
    </div>
  );
}

export default App;
