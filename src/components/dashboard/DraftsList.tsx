'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DraftItem } from '@/types/letter';
import { getAllDrafts, deleteDraft, duplicateDraft } from '@/utils/storage';
import { formatDateToFormal } from '@/utils/formatters';
import { 
  Archive, 
  Clock, 
  User, 
  Trash2, 
  Copy, 
  Edit3, 
  FilePlus, 
  FileText,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/context/ToastContext';

interface DraftsListProps {
  onDraftCountChange?: (count: number) => void;
  limit?: number;
}

export function DraftsList({ onDraftCountChange, limit }: DraftsListProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadDrafts = React.useCallback(() => {
    const list = getAllDrafts();
    setDrafts(list);
    onDraftCountChange?.(list.length);
    setLoading(false);
  }, [onDraftCountChange]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      loadDrafts();
    });
    return () => cancelAnimationFrame(frame);
  }, [loadDrafts]);

  const handleDelete = () => {
    if (!deleteTargetId) return;
    const ok = deleteDraft(deleteTargetId);
    if (ok) {
      showToast('Draft deleted successfully', undefined, 'info');
      loadDrafts();
    } else {
      showToast('Failed to delete draft', undefined, 'error');
    }
    setDeleteTargetId(null);
  };

  const handleDuplicate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const copy = duplicateDraft(id);
    if (copy) {
      showToast('Draft duplicated', `Created copy: ${copy.title}`, 'success');
      loadDrafts();
    } else {
      showToast('Failed to duplicate draft', undefined, 'error');
    }
  };

  const displayedDrafts = limit ? drafts.slice(0, limit) : drafts;

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p className="text-xs">Loading saved drafts...</p>
      </div>
    );
  }

  if (drafts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center shadow-2xs">
        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center mb-3">
          <FileText className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-slate-800">
          No saved drafts yet
        </h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
          Letters you work on are automatically saved locally. You can also save multiple drafts to continue later.
        </p>
        <button
          type="button"
          onClick={() => router.push('/new')}
          className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-[#0f2942] hover:bg-[#1e3a8a] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
        >
          <FilePlus className="w-4 h-4 text-amber-300" />
          <span>Create First Letter</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedDrafts.map((draft) => {
          const formattedUpdated = new Date(draft.updatedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <div
              key={draft.id}
              onClick={() => router.push(`/new?draft=${draft.id}`)}
              className="bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all p-5 flex flex-col justify-between cursor-pointer group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {formattedUpdated}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Draft
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-900 transition-colors line-clamp-1">
                  {draft.title || 'Untitled Letter'}
                </h4>

                <p className="text-xs text-slate-600 mt-1 line-clamp-2 italic">
                  {draft.subject ? `Sub: ${draft.subject}` : 'No subject specified'}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 truncate max-w-[150px]">
                    <User className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-700">{draft.fromName || 'Unnamed'}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {formatDateToFormal(draft.date)}
                  </span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-blue-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  <Edit3 className="w-3.5 h-3.5" />
                  Continue Editing
                </span>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => handleDuplicate(draft.id, e)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Duplicate draft"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(draft.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete draft"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Letter Draft"
        message="Are you sure you want to permanently delete this draft from local storage? This action cannot be undone."
        confirmLabel="Delete Draft"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </>
  );
}
