
'use client';

import React, { useState, useEffect } from 'react';
import type { Note } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Edit3 } from 'lucide-react';

interface NoteEditorProps {
  note: Note | undefined | null;
  onNoteUpdate: (updatedNote: Note) => void;
}

export function NoteEditor({ note, onNoteUpdate }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [note]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (note) {
      onNoteUpdate({ ...note, title: newTitle, updatedAt: new Date().toISOString() });
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    if (note) {
      onNoteUpdate({ ...note, content: newContent, updatedAt: new Date().toISOString() });
    }
  };

  if (!note) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-center text-muted-foreground">
        <Edit3 className="h-16 w-16 text-primary/20" />
        <div className="space-y-1">
            <h2 className="text-lg font-medium text-foreground">Select a note</h2>
            <p className="text-sm">Choose a note from the list to view or edit it, or create a new one to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <Input
          value={title}
          onChange={handleTitleChange}
          placeholder="Note title"
          className="text-2xl font-bold border-none shadow-none focus-visible:ring-0 h-auto p-0"
        />
        <div className="text-sm text-muted-foreground mt-1">
            Last updated: {new Date(note.updatedAt).toLocaleString()}
        </div>
      </div>
      <ScrollArea className="flex-1">
        <Textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing..."
          className="h-full w-full resize-none border-none shadow-none focus-visible:ring-0 p-4 text-base leading-relaxed"
        />
      </ScrollArea>
    </div>
  );
}
