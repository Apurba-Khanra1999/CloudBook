
'use client';

import React, { useState, useEffect } from 'react';
import type { Note, Tag } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Edit3, Tag as TagIcon, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { allTags } from '@/lib/mock-data';

interface NoteEditorProps {
  note: Note | undefined | null;
  onNoteUpdate: (updatedNote: Note) => void;
  onNoteDelete: (noteId: string) => void;
}

export function NoteEditor({ note, onNoteUpdate, onNoteDelete }: NoteEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<Tag[]>(allTags);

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
  
  const handleTagToggle = (tagId: string) => {
    if (!note) return;
    const newTags = note.tags.includes(tagId)
      ? note.tags.filter(t => t !== tagId)
      : [...note.tags, tagId];
    onNoteUpdate({ ...note, tags: newTags, updatedAt: new Date().toISOString() });
  };

  const handleDelete = () => {
    if (note) {
      onNoteDelete(note.id);
    }
  };

  if (!note) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 bg-background/95 p-8 text-center text-muted-foreground">
        <Edit3 className="h-16 w-16 text-primary/20" />
        <div className="space-y-1">
          <h2 className="text-xl font-medium text-foreground">Select a note</h2>
          <p className="mx-auto max-w-xs text-sm">
            Choose a note from the list to view or edit it, or create a new one to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 bg-background/95">
      <div className="mx-auto w-full max-w-4xl p-4 md:p-6 lg:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
            <div>
                <Input
                value={title}
                onChange={handleTitleChange}
                placeholder="Note title"
                className="mb-2 h-auto border-none bg-transparent p-0 text-3xl font-bold shadow-none focus-visible:ring-0 lg:text-4xl"
                />
                <div className="text-sm text-muted-foreground">
                    Last updated: {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <TagIcon className="h-5 w-5" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-56">
                        <div className="grid gap-4">
                            <h4 className="font-medium leading-none">Tags</h4>
                            <div className="grid gap-2">
                                {tags.map((tag) => (
                                    <div key={tag.id} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`tag-${tag.id}`}
                                            checked={note.tags.includes(tag.id)}
                                            onCheckedChange={() => handleTagToggle(tag.id)}
                                        />
                                        <label
                                            htmlFor={`tag-${tag.id}`}
                                            className="flex items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                        >
                                            <TagIcon className={cn("h-4 w-4", tag.color)} />
                                            {tag.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="h-5 w-5" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the note titled "{note.title}".
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
            {note.tags.map(tagId => {
                const tag = tags.find(t => t.id === tagId);
                if (!tag) return null;
                return <Badge key={tagId} variant="secondary" className="flex items-center gap-1.5"><TagIcon className={cn("h-3 w-3", tag.color)} />{tag.name}</Badge>
            })}
        </div>

        <Textarea
          value={content}
          onChange={handleContentChange}
          placeholder="Start writing..."
          className="h-full min-h-[calc(100vh-250px)] w-full resize-none border-none bg-transparent p-0 text-base leading-relaxed shadow-none focus-visible:ring-0 lg:text-lg"
        />
      </div>
    </ScrollArea>
  );
}
