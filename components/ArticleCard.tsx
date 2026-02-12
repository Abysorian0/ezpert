
import React, { useState } from 'react';
import { Article } from '../types';

interface ArticleCardProps {
  article: Article;
  onLike: (id: string) => void;
  onHeart: (id: string) => void;
  onAuthorClick?: (authorId: string) => void;
  isLocked?: boolean;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, onLike, onHeart, onAuthorClick, isLocked }) => {
  const [liked, setLiked] = useState(false);
  const [hearted, setHearted] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!liked) {
      setLiked(true);
      onLike(article.id);
    }
  };

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hearted) {
      setHearted(true);
      onHeart(article.id);
    }
  };

  return (
    <div className="relative group bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 flex flex-col h-full">
      {/* High-End Hover Tooltip */}
      <div className="absolute bottom-full left-0 right-0 mb-4 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 pointer-events-none group-hover:pointer-events-auto transition-all duration-300 z-50 translate-y-2 group-hover:translate-y-0 hidden md:block">
        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-2xl relative overflow-hidden ring-4 ring-white/10">
          <div className="absolute top-0 right-0 p-3 opacity-10">
            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
            </svg>
          </div>
          
          <div className="flex items-center space-x-2 mb-3">
             <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
             <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Quick Preview</p>
          </div>
          
          <h4 className="text-lg font-bold mb-4 leading-tight border-b border-white/10 pb-3">{article.title}</h4>
          
          <div className="max-h-56 overflow-y-auto pr-2 custom-scrollbar text-sm leading-relaxed text-slate-300">
            {isLocked ? "Content restricted to premium subscribers." : article.content}
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45"></div>
        </div>
      </div>

      <div className="overflow-hidden rounded-t-2xl">
        {article.mediaUrl && (
          <div className="h-48 w-full bg-slate-200 relative overflow-hidden">
            {article.mediaType === 'video' ? (
              <video className="w-full h-full object-cover" src={article.mediaUrl} />
            ) : (
              <img className="w-full h-full object-cover" src={article.mediaUrl} alt={article.title} />
            )}
            {article.isConsultation && (
              <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] font-black px-3 py-1.5 rounded-lg shadow-lg">
                PREMIUM
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
          {article.tags.map((tag, i) => (
            <span key={i} className="text-[9px] font-black uppercase tracking-widest bg-indigo-50 text-indigo-600 px-2 py-1 rounded-md">
              #{tag}
            </span>
          ))}
        </div>
        <h3 className="text-xl font-black mb-3 text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">{article.title}</h3>
        
        {isLocked ? (
          <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 text-center mb-4">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Subscriber Content</p>
          </div>
        ) : (
          <p className="text-slate-500 line-clamp-2 text-sm font-medium leading-relaxed mb-6">
            {article.content}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-slate-50 pt-5">
          <div className="flex items-center space-x-4">
            <button onClick={handleLike} className={`flex items-center space-x-1.5 ${liked ? 'text-indigo-600' : 'text-slate-300'}`}>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.106-1.79V10.333H6z"/></svg>
              <span className="text-[11px] font-black">{article.likes + (liked ? 1 : 0)}</span>
            </button>
            <button onClick={handleHeart} className={`flex items-center space-x-1.5 ${hearted ? 'text-rose-600' : 'text-slate-300'}`}>
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
              <span className="text-[11px] font-black">{article.hearts + (hearted ? 1 : 0)}</span>
            </button>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onAuthorClick?.(article.authorId); }}
            className="flex flex-col items-end group/author hover:scale-105 transition-transform"
          >
             <span className="text-[8px] text-slate-400 font-black uppercase tracking-widest">Expert</span>
             <span className="text-[11px] text-indigo-600 font-bold group-hover:underline">{article.authorName}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
