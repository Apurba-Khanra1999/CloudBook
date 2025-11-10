
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  Folder,
  Tag as TagIcon,
  Leaf,
  Plus,
  Search,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { allNotes, allFolders, allTags } from '@/lib/mock-data';
import type { Note, Folder as FolderType, Tag as TagType } from '@/lib/types';
import { NoteEditor } from './note-editor';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

function Logo() {
  return (
    <div className="flex items-center gap-2 text-primary">
      <Leaf className="h-6 w-6" />
      <h1 className="text-lg font-bold text-foreground">VerdantNote</h1>
    </div>
  );
}

export function VerdantNoteApp() {
  const [notes, setNotes] = useState<Note[]>(allNotes);
  const [folders] = useState<FolderType[]>(allFolders);
  const [tags] = useState<TagType[]>(allTags);

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<{
    type: 'all' | 'folder' | 'tag';
    id: string | null;
  }>({ type: 'folder', id: 'inbox' });
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  const [isNoteView, setIsNoteView] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isMobile) {
      setIsNoteView(true);
    } else {
        setIsNoteView(activeNoteId !== null);
    }
  }, [isMobile, activeNoteId]);

  const handleSelectNote = (noteId: string) => {
    setActiveNoteId(noteId);
    if (isMobile) {
      setIsNoteView(true);
    }
  };

  const handleNoteUpdate = (updatedNote: Note) => {
    setNotes(notes.map(n => (n.id === updatedNote.id ? updatedNote : n)));
  };

  const handleNewNote = () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: 'New Note',
      content: '',
      folderId: filter.type === 'folder' && filter.id ? filter.id : 'inbox',
      tags: filter.type === 'tag' && filter.id ? [filter.id] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    toast({
        title: "Note created",
        description: "A new note has been added to your notebook.",
      });
  };

  const activeNote = useMemo(() => notes.find(n => n.id === activeNoteId), [
    notes,
    activeNoteId,
  ]);

  const filteredNotes = useMemo(() => {
    let notesToFilter = notes;

    if (filter.type === 'folder') {
      notesToFilter = notes.filter(n => n.folderId === filter.id);
    } else if (filter.type === 'tag') {
      notesToFilter = notes.filter(n => n.tags.includes(filter.id!));
    }
    
    if (searchQuery) {
        return notesToFilter.filter(
            note =>
              note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              note.content.toLowerCase().includes(searchQuery.toLowerCase())
          );
    }

    return notesToFilter;
  }, [notes, filter, searchQuery]);

  const MainSidebar = () => (
     <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <Button variant="default" className="w-full" onClick={handleNewNote}>
              <Plus className="mr-2 h-4 w-4" />
              New Note
            </Button>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarMenu>
              {folders.map(folder => (
                <SidebarMenuItem key={folder.id}>
                  <SidebarMenuButton
                    onClick={() => setFilter({ type: 'folder', id: folder.id })}
                    isActive={filter.type === 'folder' && filter.id === folder.id}
                  >
                    <folder.icon className="h-4 w-4" />
                    <span>{folder.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
             <h3 className="px-2 text-sm font-medium text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">Tags</h3>
            <SidebarMenu>
              {tags.map(tag => (
                <SidebarMenuItem key={tag.id}>
                  <SidebarMenuButton
                    onClick={() => setFilter({ type: 'tag', id: tag.id })}
                    isActive={filter.type === 'tag' && filter.id === tag.id}
                  >
                    <TagIcon className={cn("h-4 w-4", tag.color)} />
                    <span>{tag.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://picsum.photos/seed/1/100/100" />
              <AvatarFallback>VN</AvatarFallback>
            </Avatar>
            <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold">User</span>
                <span className="text-xs text-muted-foreground">user@verdant.com</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
  )

  return (
    <SidebarProvider>
      <MainSidebar />
      <div className="md:pl-[var(--sidebar-width)] transition-all duration-200 ease-in-out group-data-[collapsible=icon]/sidebar-wrapper:md:pl-[var(--sidebar-width-icon)]">
      <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6 md:hidden">
        <SidebarTrigger />
        <Logo />
      </header>
        <div className="flex h-[calc(100vh-3.5rem)] md:h-screen">
            <div
            className={cn(
                'w-full flex-col border-r bg-background/95 backdrop-blur-sm md:w-80 lg:w-96',
                isMobile && isNoteView ? 'hidden' : 'flex'
            )}
            >
            <div className="p-4">
                <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search notes..."
                    className="pl-8 w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                </div>
            </div>
            <ScrollArea className="flex-1">
                <div className="p-4 pt-0">
                {filteredNotes.map(note => (
                    <button
                    key={note.id}
                    onClick={() => handleSelectNote(note.id)}
                    className={cn(
                        'block w-full text-left p-3 rounded-lg transition-colors',
                        activeNoteId === note.id
                        ? 'bg-primary/10'
                        : 'hover:bg-accent'
                    )}
                    >
                    <h3 className="font-semibold text-sm truncate">{note.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                        {note.content.replace(/#/g, '').trim().split('\n')[0] || "No additional content"}
                    </p>
                    <time className="text-xs text-muted-foreground/80 mt-1 block">{note.updatedAt}</time>
                    </button>
                ))}
                </div>
            </ScrollArea>
            </div>
            <div
            className={cn(
                'flex-1 flex-col',
                isMobile && !isNoteView ? 'hidden' : 'flex'
            )}
            >
            {isMobile && activeNote && (
                <div className="p-2 border-b">
                    <Button variant="ghost" size="sm" onClick={() => setActiveNoteId(null)}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to list
                    </Button>
                </div>
            )}
            <NoteEditor note={activeNote} onNoteUpdate={handleNoteUpdate} />
            </div>
        </div>
      </div>
    </SidebarProvider>
  );
}
