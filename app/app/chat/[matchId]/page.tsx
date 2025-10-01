'use client';

import { useState, useEffect, useRef } from 'react';
import { use } from 'react';
import { trpc } from '../../../../src/lib/trpc/client';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Card } from '../../../../components/ui/card';
import { Loader2, Send, ArrowLeft, MessageCircle, MessageCircleIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { MessageSkeleton } from '../../../../components/message-skeleton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../../../../components/ui/dropdown-menu';
import { MoreVertical, Flag } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../../../components/ui/alert-dialog';
import { ReportDialog } from '../../../../components/report-dialog';

export default function ChatPage({ params }: { params: Promise<{ matchId: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();
  const [unmatchDialogOpen, setUnmatchDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  const { data: match, isLoading: matchLoading } = trpc.match.getMatchById.useQuery({
    matchId: resolvedParams.matchId,
  });

  const { data: messages, isLoading: messagesLoading } = trpc.message.getMessages.useQuery({
    matchId: resolvedParams.matchId,
    limit: 50,
  });

  const sendMessageMutation = trpc.message.send.useMutation({
    onSuccess: () => {
      setMessage('');
      utils.message.getMessages.invalidate({ matchId: resolvedParams.matchId });
    },
    onError: () => {
      toast.error('Failed to send message');
    },
  });

  const unmatchMutation = trpc.unmatch.unmatch.useMutation({
    onSuccess: () => {
      toast.success('Match removed successfully');
      router.push('/app/matches');
    },
    onError: () => {
      toast.error('Failed to unmatch');
    },
  });

  const handleUnmatch = () => {
    unmatchMutation.mutate({ matchId: resolvedParams.matchId });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    sendMessageMutation.mutate({
      matchId: resolvedParams.matchId,
      content: message.trim(),
    });
  };

  if (matchLoading || messagesLoading) {
    return (
      <div className="max-w-4xl mx-auto h-[calc(100vh-180px)] flex flex-col">
        {/* Header Skeleton */}
        <div className="flex items-center gap-4 pb-4 border-b">
          <Button variant="ghost" size="icon" disabled>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-muted rounded-full" />
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted rounded" />
              <div className="h-4 w-24 bg-muted rounded" />
            </div>
          </div>
        </div>

        {/* Messages Skeleton */}
        <div className="flex-1 overflow-y-auto py-4">
          <MessageSkeleton />
        </div>

        {/* Input Skeleton */}
        <div className="flex items-center gap-2 pt-4 border-t">
          <div className="flex-1 h-10 bg-muted rounded" />
          <div className="h-10 w-10 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (!match || !match.profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] space-y-4">
        <p className="text-xl text-muted-foreground">Match not found</p>
        <Button onClick={() => router.push('/app/matches')}>
          Back to Matches
        </Button>
      </div>
    );
  }

  const age = new Date().getFullYear() - new Date(match.profile.dateOfBirth).getFullYear();

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-180px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b">
        <Link href="/app/matches">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden bg-primary/10">
            {match.profile.photos && match.profile.photos.length > 0 ? (
              <img
                src={match.profile.photos[0]}
                alt={match.profile.firstName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-lg font-bold text-primary">
                {match.profile.firstName[0]}{match.profile.lastName[0]}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-semibold">
              {match.profile.firstName}, {age}
            </h2>
            <p className="text-sm text-muted-foreground">
              {match.profile.city}, {match.profile.country}
            </p>
          </div>
        </div>

        {/* More Options Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => setReportDialogOpen(true)}
            >
              <Flag className="h-4 w-4 mr-2" />
              Report User
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setUnmatchDialogOpen(true)}
            >
              Unmatch
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {!messages || messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
              <MessageCircleIcon className="h-12 w-12 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-lg font-medium">No messages yet</p>
              <p className="text-sm text-muted-foreground">
                Start the conversation with {match.profile.firstName}!
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg: any) => {
              const isOwn = msg.senderId !== match.profile?.userId;
              
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}
                >
                  <div
                    className={`max-w-[70%] ${
                      isOwn
                        ? 'bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg'
                        : 'bg-muted shadow-md'
                    } rounded-2xl px-4 py-3 transition-all hover:shadow-xl`}
                  >
                    <p className="break-words leading-relaxed">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      }`}
                    >
                      {formatDistanceToNow(new Date(msg.createdAt))} ago
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 pt-4 border-t">
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border-2 focus:border-primary transition-colors"
          disabled={sendMessageMutation.isPending}
          maxLength={1000}
        />
        <Button
          type="submit"
          size="icon"
          disabled={!message.trim() || sendMessageMutation.isPending}
          className="h-10 w-10 bg-gradient-to-br from-primary to-accent hover:shadow-lg hover:scale-105 transition-all"
        >
          <Send className="h-5 w-5" />
        </Button>
      </form>

      {/* Report Dialog */}
      <ReportDialog
        open={reportDialogOpen}
        onOpenChange={setReportDialogOpen}
        reportedUserId={match.profile.userId}
        reportedUserName={match.profile.firstName}
      />

      {/* Unmatch Confirmation Dialog */}
      <AlertDialog open={unmatchDialogOpen} onOpenChange={setUnmatchDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unmatch?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unmatch with {match.profile.firstName}? This will remove the match and all messages. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnmatch}
              disabled={unmatchMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {unmatchMutation.isPending ? 'Unmatching...' : 'Unmatch'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

