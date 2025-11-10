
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
} from '@/components/ui/sidebar';
import {
  Folder,
  Tag as TagIcon,
  Leaf,
  Plus,
  Search,
  ArrowLeft,
  Book,
  Inbox,
  Trash2,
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
import { formatDistanceToNow } from 'date-fns';

function Logo() {
  return (
    <div className="flex items-center gap-2 text-primary">
      <Leaf className="h-6 w-6" />
      <h1 className="text-lg font-bold text-foreground">VerdantNote</h1>
    </div>
  );
}

const tagColors = [
    'text-blue-500',
    'text-green-500',
    'text-yellow-500',
    'text-red-500',
    'text-purple-500',
    'text-pink-500',
    'text-indigo-500',
    'text-gray-500',
];

function getRandomTagColor() {
    return tagColors[Math.floor(Math.random() * tagColors.length)];
}

export function VerdantNoteApp() {
  const [notes, setNotes] = useState<Note[]>(allNotes);
  const [folders] = useState<FolderType[]>(allFolders);
  const [tags, setTags] = useState<TagType[]>(allTags);

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<{
    type: 'all' | 'folder' | 'tag';
    id: string | null;
  }>({ type: 'folder', id: 'inbox' });
  const [searchQuery, setSearchQuery] = useState('');
  const isMobile = useIsMobile();
  const [isNoteView, setIsNoteView] = useState(false);
  const { toast } = useToast();

  const filteredNotes = useMemo(() => {
    let notesToFilter = notes;

    if (filter.type === 'folder') {
        if(filter.id !== 'all' && filter.id) {
             notesToFilter = notes.filter(n => n.folderId === filter.id);
        }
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

    return notesToFilter.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, filter, searchQuery]);
  
  useEffect(() => {
    // If we are not on mobile, there are filtered notes, and no note is active, select the first one.
    if (!isMobile && !activeNoteId && filteredNotes.length > 0) {
      setActiveNoteId(filteredNotes[0].id);
    }
    // If an active note is selected that is NOT in the filtered list, deselect it.
    if (activeNoteId && !filteredNotes.some(n => n.id === activeNoteId)) {
        setActiveNoteId(null);
    }
    
    // Auto-select first note if list changes and nothing is selected
    if (!isMobile && !activeNoteId && filteredNotes.length > 0) {
        setActiveNoteId(filteredNotes[0].id);
    }
  
    // Control note view visibility on mobile
    if (isMobile) {
      setIsNoteView(activeNoteId !== null);
    } else {
      setIsNoteView(true); // Always show note view on desktop
    }
  }, [isMobile, activeNoteId, filteredNotes]);

  const handleSelectNote = (noteId: string) => {
    setActiveNoteId(noteId);
    if (isMobile) {
      setIsNoteView(true);
    }
  };

  const handleNoteUpdate = (updatedNote: Note) => {
    setNotes(notes.map(n => (n.id === updatedNote.id ? updatedNote : n)).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));
  };
  
  const handleNoteDelete = (noteId: string) => {
    const noteToDelete = notes.find(n => n.id === noteId);
    setNotes(notes => notes.filter(n => n.id !== noteId));
    toast({
        title: "Note deleted",
        description: `The note "${noteToDelete?.title || 'Untitled'}" has been moved to trash.`,
    });
    if (activeNoteId === noteId) {
        const remainingNotes = filteredNotes.filter(n => n.id !== noteId);
        if (remainingNotes.length > 0) {
            const currentIndex = filteredNotes.findIndex(n => n.id === noteId);
            const nextNote = remainingNotes[Math.min(currentIndex, remainingNotes.length - 1)];
            setActiveNoteId(nextNote.id);
        } else {
            setActiveNoteId(null);
        }
    }
    if (isMobile) {
        setIsNoteView(false);
    }
};

  const handleNewNote = () => {
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: 'New Note',
      content: '',
      folderId: filter.type === 'folder' && filter.id && filter.id !== 'all' ? filter.id : 'inbox',
      tags: filter.type === 'tag' && filter.id ? [filter.id] : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    if(isMobile) {
        setIsNoteView(true);
    }
    toast({
        title: "Note created",
        description: "A new note has been added to your notebook.",
      });
  };

  const handleTagCreate = (tagName: string) => {
    if (tagName && !tags.find(t => t.name.toLowerCase() === tagName.toLowerCase())) {
        const newTag: TagType = {
            id: tagName.toLowerCase().replace(/\s/g, '-'),
            name: tagName,
            color: getRandomTagColor(),
        };
        setTags([...tags, newTag]);
        toast({
            title: "Tag created",
            description: `The tag "${tagName}" has been created.`,
        });
        return newTag;
    }
    // If tag exists, return it to be added to the note
    return tags.find(t => t.name.toLowerCase() === tagName.toLowerCase());
  };

  const activeNote = useMemo(() => notes.find(n => n.id === activeNoteId), [
    notes,
    activeNoteId,
  ]);

  const MainSidebar = () => (
     <Sidebar collapsible="icon">
        <SidebarHeader className="h-14 justify-center">
          <div className="group-data-[collapsible=icon]:hidden">
            <Logo />
          </div>
          <div className="hidden group-data-[collapsible=icon]:flex">
             <Leaf className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1" />
          <SidebarTrigger className="hidden md:flex" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <Button variant="default" className="w-full justify-center" onClick={handleNewNote}>
              <Plus />
              <span className="group-data-[collapsible=icon]:hidden">New Note</span>
            </Button>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                    onClick={() => setFilter({ type: 'folder', id: 'all' })}
                    isActive={filter.type === 'folder' && filter.id === 'all'}
                    tooltip="All Notes"
                >
                    <Book />
                    <span className="group-data-[collapsible=icon]:hidden">All Notes</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {folders.map(folder => (
                <SidebarMenuItem key={folder.id}>
                  <SidebarMenuButton
                    onClick={() => setFilter({ type: 'folder', id: folder.id })}
                    isActive={filter.type === 'folder' && filter.id === folder.id}
                    tooltip={folder.name}
                  >
                    <folder.icon />
                    <span className="group-data-[collapsible=icon]:hidden">{folder.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup>
             <h3 className="px-2 text-xs font-medium text-muted-foreground mb-2 group-data-[collapsible=icon]:hidden">Tags</h3>
            <SidebarMenu>
              {tags.map(tag => (
                <SidebarMenuItem key={tag.id}>
                  <SidebarMenuButton
                    onClick={() => setFilter({ type: 'tag', id: tag.id })}
                    isActive={filter.type === 'tag' && filter.id === tag.id}
                    tooltip={tag.name}
                  >
                    <TagIcon className={cn(tag.color)} />
                    <span className="group-data-[collapsible=icon]:hidden">{tag.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 p-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src="https://picsum.photos/seed/1/100/100" data-ai-hint="profile avatar" />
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

  const getFilterName = () => {
    if (filter.type === 'folder') {
        if(filter.id === 'all') return 'All Notes';
        return folders.find(f => f.id === filter.id)?.name;
    }
    if (filter.type === 'tag') {
        return tags.find(t => t.id === filter.id)?.name;
    }
    return 'All Notes';
  }

  return (
    <SidebarProvider>
      <MainSidebar />
      <SidebarInset className="max-h-screen">
      <div className={cn("flex-1 flex flex-col min-h-0", isMobile && isNoteView ? 'hidden' : 'flex')}>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 md:px-4">
          <SidebarTrigger className="md:hidden"/>
          <div className="flex-1">
            <h1 className="text-lg font-semibold tracking-tight">
              {getFilterName()}
            </h1>
          </div>
          <div className="relative ml-auto flex-1 md:grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>
        <div className="flex flex-1 overflow-hidden">
            <div
            className={cn(
                'w-full flex-col border-r bg-background/95 md:w-80 lg:w-96 md:flex',
                isMobile && isNoteView ? 'hidden' : 'flex'
            )}
            >
            <ScrollArea className="flex-1">
                <div className="p-2">
                {filteredNotes.length > 0 ? (
                  filteredNotes.map(note => (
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
                      <h3 className="font-semibold text-sm truncate mb-1">{note.title || "Untitled Note"}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-1">
                          {note.content.replace(/#/g, '').trim().split('\n')[0] || "No additional content"}
                      </p>
                      <time className="text-xs text-muted-foreground/80 mt-1 block">
                          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                      </time>
                    </button>
                  ))
                ) : (
                  <div className="text-center p-8 text-sm text-muted-foreground">
                    No notes found.
                  </div>
                )}
                </div>
            </ScrollArea>
            </div>
            <div
            className={cn(
                'flex-1 flex flex-col',
                isMobile && !isNoteView ? 'hidden' : 'flex'
            )}
            >
            {isMobile && activeNote && (
                <div className="p-2 border-b bg-background">
                    <Button variant="ghost" size="sm" onClick={() => setActiveNoteId(null)}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </div>
            )}
            <NoteEditor 
                note={activeNote} 
                onNoteUpdate={handleNoteUpdate} 
                onNoteDelete={handleNoteDelete}
                allTags={tags}
                onTagCreate={handleTagCreate}
            />
            </div>
        </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
