'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { deleteAttendanceAction, updateAttendanceAction } from '@/app/actions';
import { ExpandableNote } from '@/components/ExpandableNote';

interface AttendanceRecord {
  id: string;
  date: Date;
  checkInAt: Date | null;
  checkInNote: string | null;
  checkOutAt: Date | null;
  checkOutNote: string | null;
  stayMinutes: number;
}

function toDateTimeLocal(value: Date | null) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60 * 1000).toISOString().slice(0, 16);
}

function formatDate(value: Date) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatTime(value: Date | null) {
  return value ? new Date(value).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tokyo' }) : '-';
}

export function AttendanceLogActions({
  record,
  variant = 'table',
}: {
  record: AttendanceRecord;
  variant?: 'table' | 'card';
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [checkInAt, setCheckInAt] = useState(toDateTimeLocal(record.checkInAt));
  const [checkOutAt, setCheckOutAt] = useState(toDateTimeLocal(record.checkOutAt));
  const [checkInNote, setCheckInNote] = useState(record.checkInNote || '');
  const [checkOutNote, setCheckOutNote] = useState(record.checkOutNote || '');

  const startEditing = () => {
    setCheckInAt(toDateTimeLocal(record.checkInAt));
    setCheckOutAt(toDateTimeLocal(record.checkOutAt));
    setCheckInNote(record.checkInNote || '');
    setCheckOutNote(record.checkOutNote || '');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setCheckInAt(toDateTimeLocal(record.checkInAt));
    setCheckOutAt(toDateTimeLocal(record.checkOutAt));
    setCheckInNote(record.checkInNote || '');
    setCheckOutNote(record.checkOutNote || '');
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateAttendanceAction(record.id, checkInAt, checkOutAt, checkInNote, checkOutNote);
      setIsEditing(false);
      router.refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('この打刻ログを削除しますか？')) return;
    setIsSaving(true);
    try {
      await deleteAttendanceAction(record.id);
      router.refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const parsedCheckIn = checkInAt ? new Date(checkInAt) : null;
  const parsedCheckOut = checkOutAt ? new Date(checkOutAt) : null;
  const editedStayMinutes = parsedCheckIn && parsedCheckOut
    ? Math.max(0, Math.floor((parsedCheckOut.getTime() - parsedCheckIn.getTime()) / (1000 * 60)))
    : 0;
  const stayLabel = isEditing
    ? editedStayMinutes > 0 ? `${Math.floor(editedStayMinutes / 60)}h ${editedStayMinutes % 60}m` : '-'
    : record.stayMinutes > 0 ? `${Math.floor(record.stayMinutes / 60)}h ${record.stayMinutes % 60}m` : '-';

  const inputClass = 'w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100';
  const noteClass = `${inputClass} min-h-16 resize-y`;
  const mobileInputClass = 'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100';
  const mobileNoteClass = `${mobileInputClass} min-h-20 resize-y`;

  if (variant === 'card') {
    return (
      <article className={`rounded-xl border p-3.5 transition-colors ${isEditing ? 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-800/70 dark:bg-emerald-950/20' : 'border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/50'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-sm font-semibold text-zinc-800 dark:text-zinc-200">{formatDate(record.date)}</span>
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              {stayLabel}
            </span>
          </div>
          {!isEditing && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-2 text-zinc-500 hover:bg-zinc-200/70 hover:text-blue-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-blue-400 touch-manipulation"
                aria-label="ログを編集"
                title="編集"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isSaving}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-2 text-zinc-500 hover:bg-zinc-200/70 hover:text-red-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-red-400 touch-manipulation"
                aria-label="ログを削除"
                title="削除"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {isEditing ? (
          <div className="mt-3 flex flex-col gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">始業日時</label>
              <input aria-label="始業日時" type="datetime-local" value={checkInAt} onChange={(event) => setCheckInAt(event.target.value)} className={mobileInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">終業日時</label>
              <input aria-label="終業日時" type="datetime-local" value={checkOutAt} onChange={(event) => setCheckOutAt(event.target.value)} className={mobileInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">始業メモ</label>
              <textarea aria-label="始業メモ" value={checkInNote} onChange={(event) => setCheckInNote(event.target.value)} className={mobileNoteClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">終業メモ</label>
              <textarea aria-label="終業メモ" value={checkOutNote} onChange={(event) => setCheckOutNote(event.target.value)} className={mobileNoteClass} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 touch-manipulation"
              >
                <Check className="h-4 w-4" />
                保存
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={isSaving}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-100 px-3 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 touch-manipulation"
              >
                <X className="h-4 w-4" />
                キャンセル
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-2.5 flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-white/80 px-3 py-2 dark:bg-zinc-900/70">
              <div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">始業</div>
                <div className="font-mono text-sm font-medium text-zinc-800 dark:text-zinc-200">{formatTime(record.checkInAt)}</div>
              </div>
              <div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">終業</div>
                <div className="font-mono text-sm font-medium text-zinc-800 dark:text-zinc-200">{formatTime(record.checkOutAt)}</div>
              </div>
            </div>

            {record.checkInNote || record.checkOutNote ? (
              <div className="flex flex-col gap-2 text-sm">
                {record.checkInNote && (
                  <div>
                    <div className="mb-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">朝のひとこと</div>
                    <ExpandableNote note={record.checkInNote} />
                  </div>
                )}
                {record.checkOutNote && (
                  <div>
                    <div className="mb-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">帰りのひとこと</div>
                    <ExpandableNote note={record.checkOutNote} />
                  </div>
                )}
              </div>
            ) : (
              <div className="text-xs text-zinc-400 dark:text-zinc-500">メモなし</div>
            )}
          </div>
        )}
      </article>
    );
  }

  return (
    <tr className={`group transition-colors ${isEditing ? 'bg-emerald-50/60 dark:bg-emerald-950/20' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/30'}`}>
      <td className="py-3.5 px-3 font-mono font-medium text-zinc-700 dark:text-zinc-300">{formatDate(record.date)}</td>
      <td className="py-3.5 px-3 text-zinc-500 dark:text-zinc-400 font-mono">
        {isEditing ? <input aria-label="始業日時" type="datetime-local" value={checkInAt} onChange={(event) => setCheckInAt(event.target.value)} className={inputClass} /> : formatTime(record.checkInAt)}
      </td>
      <td className="py-3.5 px-3 text-zinc-500 dark:text-zinc-400 font-mono">
        {isEditing ? <input aria-label="終業日時" type="datetime-local" value={checkOutAt} onChange={(event) => setCheckOutAt(event.target.value)} className={inputClass} /> : formatTime(record.checkOutAt)}
      </td>
      <td className="py-3.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
        {stayLabel}
      </td>
      <td className="w-[280px] max-w-[280px] py-3.5 px-3 text-zinc-800 dark:text-zinc-200">
        {isEditing ? <textarea aria-label="始業メモ" value={checkInNote} onChange={(event) => setCheckInNote(event.target.value)} className={noteClass} /> : <ExpandableNote note={record.checkInNote} />}
      </td>
      <td className="w-[280px] max-w-[280px] py-3.5 px-3 text-zinc-800 dark:text-zinc-200">
        {isEditing ? <textarea aria-label="終業メモ" value={checkOutNote} onChange={(event) => setCheckOutNote(event.target.value)} className={noteClass} /> : <ExpandableNote note={record.checkOutNote} />}
      </td>
      <td className="w-20 px-3">
        <div className={isEditing
          ? 'flex items-center justify-end gap-2'
          : 'flex items-center justify-end gap-2 transition-opacity [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:pointer-events-auto [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:pointer-events-auto [@media(hover:hover)]:group-focus-within:opacity-100'}>
          {isEditing ? (
            <>
              <button type="button" onClick={handleSave} disabled={isSaving} className="text-emerald-600 hover:text-emerald-500 disabled:opacity-50" aria-label="変更を保存" title="保存"><Check className="h-4 w-4" /></button>
              <button type="button" onClick={cancelEditing} disabled={isSaving} className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200" aria-label="編集をキャンセル" title="キャンセル"><X className="h-4 w-4" /></button>
            </>
          ) : (
            <>
              <button type="button" onClick={startEditing} className="text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400" aria-label="ログを編集" title="編集"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={handleDelete} disabled={isSaving} className="text-zinc-500 hover:text-red-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:text-red-400" aria-label="ログを削除" title="削除"><Trash2 className="h-4 w-4" /></button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
