import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ResumePreview({ markdownContent }: { markdownContent: string }) {
  // A clean, print-friendly and highly structured aesthetic renderer for a resume.
  return (
    <div className="font-sans text-neutral-900 leading-relaxed text-[11pt] print:text-[10pt] w-full max-w-full">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({node, ...props}) => (
             <h1 className="text-3xl font-bold tracking-tight mt-0 mb-2 text-center text-neutral-900 border-b-2 border-neutral-900 pb-3 uppercase" {...props} />
          ),
          h2: ({node, ...props}) => (
             <h2 className="text-lg font-bold mt-7 mb-3 border-b border-neutral-300 pb-1 text-neutral-800 tracking-wider uppercase break-after-avoid" {...props} />
          ),
          h3: ({node, ...props}) => (
             <h3 className="text-[12pt] font-semibold mt-4 mb-1 text-neutral-900 break-after-avoid flex justify-between items-baseline" {...props} />
          ),
          h4: ({node, ...props}) => (
             <h4 className="text-[11pt] font-medium mt-1 mb-1 text-neutral-700 italic break-after-avoid" {...props} />
          ),
          p: ({node, ...props}) => {
            const content = props.children?.toString() || '';
            const isContact = content.includes('|') || content.includes('📧') || content.includes('📱');
            return (
              <p className={`mb-2.5 ${isContact ? 'text-center text-neutral-600 font-medium text-sm my-3 mb-6' : 'text-neutral-700 leading-normal text-justify'}`} {...props} />
            );
          },
          ul: ({node, ...props}) => (
             <ul className="list-disc pl-5 mb-4 space-y-1.5 text-neutral-700" {...props} />
          ),
          li: ({node, ...props}) => (
             <li className="pl-1 leading-snug break-words" {...props} />
          ),
          strong: ({node, ...props}) => (
             <strong className="font-semibold text-neutral-900" {...props} />
          ),
          a: ({node, ...props}) => (
             <a className="text-neutral-600 underline hover:text-neutral-900" {...props} />
          ),
          blockquote: ({node, ...props}) => (
             <blockquote className="border-l-4 border-neutral-200 pl-4 py-1 italic text-neutral-600 my-4 bg-neutral-50" {...props} />
          )
        }}
      >
        {markdownContent}
      </ReactMarkdown>
    </div>
  );
}
