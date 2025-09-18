import React from 'react';
import type { CompanySettings, PosterContent } from '../types';
import { PhoneIcon, MailIcon, GlobeIcon } from './icons';

interface ColorTheme {
    primary: string;
    secondary: string;
    accent: string;
    textLight: string;
    textDark: string;
    tableHeader: string;
    tableHeaderText: string;
}

interface PosterPreviewProps {
  settings: CompanySettings;
  content: PosterContent;
  flagPreview: string | null;
  footerLogoPreview: string | null;
  colorTheme: ColorTheme;
}

export const PosterPreview = React.forwardRef<HTMLDivElement, PosterPreviewProps>(({ settings, content, flagPreview, footerLogoPreview, colorTheme }, ref) => {
  return (
    <div ref={ref} className="font-impact w-[420px] min-h-[594px] bg-white shadow-lg p-1" style={{ backgroundColor: colorTheme.primary }}>
      <div className="flex flex-col h-full border-2 border-white bg-white">
        
        {/* Header */}
        <header className="p-2 flex items-center" style={{backgroundColor: colorTheme.primary}}>
          <div className="w-1/4 p-0.5 bg-white border" style={{borderColor: colorTheme.primary}}>
            {flagPreview ? (
              <img src={flagPreview} alt="Country Flag" className="w-full h-16 object-cover" />
            ) : (
              <div className="h-16 w-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm">Flag</div>
            )}
          </div>
          <div className="w-3/4 text-center text-white pl-2">
            <h1 className="font-extrabold text-2xl tracking-wide">{content.urgentRequirementText}</h1>
            <h2 className="font-bold text-xl mt-1">{content.companyFor}</h2>
          </div>
        </header>

        {/* Interview Section */}
        <div className="border-t-4" style={{borderColor: colorTheme.primary}}>
          <div className="text-center py-1 bg-[#F9DD4A] border-y-2 border-black">
              <p className="font-bold text-2xl text-black tracking-tight">{content.interviewType}</p>
          </div>
          <div className="grid grid-cols-2 text-center text-xl font-bold border-b-2 border-black bg-white">
              <div className="p-1">

                  <span style={{color: colorTheme.accent}}>{content.interviewDate}</span>
              </div>
              <div className="p-1 border-l-2 border-black">

                  <span style={{color: colorTheme.accent}}>{content.cvContact}</span>
              </div>
          </div>
        </div>
        
        {/* Jobs Table */}
        <div className="px-2 py-1 flex-grow">
          <table className="w-full border-collapse border-2" style={{borderColor: colorTheme.textDark}}>
            <thead>
              <tr style={{backgroundColor: colorTheme.tableHeader, color: colorTheme.tableHeaderText}} className="font-bold text-sm">
                <th className="border-2 py-0.5 px-1 w-1/12" style={{borderColor: colorTheme.textDark}}>SL#</th>
                <th className="border-2 py-0.5 px-1 w-5/12" style={{borderColor: colorTheme.textDark}}>POSITION</th>
                <th className="border-2 py-0.5 px-1 w-2/12" style={{borderColor: colorTheme.textDark}}>QTY</th>
                <th className="border-2 py-0.5 px-1 w-4/12" style={{borderColor: colorTheme.textDark}}>SALARY</th>
              </tr>
            </thead>
            <tbody>
              {content.jobs.map((job, index) => (
                <tr key={job.id} style={{backgroundColor: index % 2 === 0 ? colorTheme.secondary : '#f0f0f0'}}>
                  <td className="border-2 text-center py-0 px-1 text-sm font-semibold" style={{borderColor: colorTheme.textDark, color: colorTheme.textDark}}>{index + 1}</td>
                  <td className="border-2 py-0 px-1 text-sm font-bold" style={{borderColor: colorTheme.textDark, color: colorTheme.textDark}}>{job.position}</td>
                  <td className="border-2 text-center py-0 px-1 text-sm font-semibold" style={{borderColor: colorTheme.textDark, color: colorTheme.textDark}}>{job.qty}</td>
                  <td className="border-2 text-center py-0 px-1 text-sm font-bold whitespace-nowrap" style={{borderColor: colorTheme.textDark, color: colorTheme.accent}}>{job.salary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <footer className="mt-auto text-[10px]">
            {/* Banners and Notes */}
            <div className="px-2 pt-1 space-y-1">
                {content.extraNotes.slice(0, 2).map((note, index) => (
                     <div key={index} className="text-center font-bold text-sm py-1 border-2" style={{backgroundColor: colorTheme.accent, borderColor: '#FFD700', color: colorTheme.textLight}}>
                        {note}
                     </div>
                ))}
            </div>
            <div>
                {content.extraNotes.slice(2).map((banner, index) => (
                    <div key={index} style={{ 
                        backgroundColor: index % 2 === 0 ? colorTheme.primary : colorTheme.secondary, 
                        color: index % 2 === 0 ? colorTheme.textLight : colorTheme.textDark,
                        borderBottom: `1px solid ${colorTheme.primary}`
                    }}
                    className="text-center font-bold text-[10px] py-1 px-2 uppercase"
                    >
                        {banner}
                    </div>
                ))}
            </div>

            {/* Contact Info */}
            <div className="p-2 flex items-center bg-white text-black">
                <div className="w-[40%] flex items-center justify-center">
                    {footerLogoPreview ? (
                        <img src={footerLogoPreview} alt="Company Footer Logo" className="max-h-12 object-contain" />
                    ) : (
                        <div className="w-[90%] h-12 bg-gray-200 flex items-center justify-center text-black text-lg font-mono">
                            logo
                        </div>
                    )}
                </div>
                
                <div className="w-[60%] flex flex-col justify-center space-y-0.5 text-[9px] font-bold pl-2">
                  {settings.emails.map((email, index) => (
                    <div key={`email-${index}`} className="flex items-center">
                      <span className="bg-black text-white rounded-full w-4 h-4 inline-flex items-center justify-center mr-2 flex-shrink-0"><MailIcon className="w-2.5 h-2.5"/></span>
                      <span className="font-sans">{email}</span>
                    </div>
                  ))}
                  <div className="flex items-center">
                    <span className="bg-black text-white rounded-full w-4 h-4 inline-flex items-center justify-center mr-2 flex-shrink-0"><GlobeIcon className="w-2.5 h-2.5"/></span>
                    <span className="font-sans">{settings.website}</span>
                  </div>
                  {settings.contacts.reduce<string[][]>((acc, _, index, arr) => {
                    if (index % 2 === 0) acc.push(arr.slice(index, index + 2));
                    return acc;
                  }, []).map((pair, index) => (
                    <div key={`contact-${index}`} className="flex items-center">
                      <span className="bg-black text-white rounded-full w-4 h-4 inline-flex items-center justify-center mr-2 flex-shrink-0"><PhoneIcon className="w-2.5 h-2.5"/></span>
                      <span className="font-sans">{pair.join(', ')}</span>
                    </div>
                  ))}
                </div>
            </div>

            {/* Address */}
            <div style={{ backgroundColor: colorTheme.primary, color: colorTheme.textLight }} className="text-center text-[9px] font-bold p-1 uppercase">
                {settings.address}
            </div>
        </footer>
      </div>
    </div>
  );
});