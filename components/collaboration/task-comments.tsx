'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Trash2 } from 'lucide-react';

interface Comment {
  id: number;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
  likes: number;
}

interface TaskCommentsProps {
  taskId: number;
  initialComments?: Comment[];
}

export function TaskComments({
  taskId,
  initialComments = [],
}: TaskCommentsProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setIsLoading(true);
    try {
      // Simulate API call
      const comment: Comment = {
        id: Date.now(),
        author: {
          name: 'Current User',
          avatar: 'CU',
        },
        content: newComment,
        timestamp: new Date().toLocaleString(),
        likes: 0,
      };

      setComments([...comments, comment]);
      setNewComment('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteComment = (id: number) => {
    setComments(comments.filter((c) => c.id !== id));
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-foreground">Comments</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Comments List */}
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border border-border bg-secondary p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                        {comment.author.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {comment.author.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {comment.timestamp}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="mt-3 text-sm text-foreground">
                    {comment.content}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Add Comment */}
          <div className="space-y-2 border-t border-border pt-4">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="bg-secondary border-border text-foreground min-h-24"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                className="border-border text-foreground hover:bg-secondary"
                onClick={() => setNewComment('')}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddComment}
                disabled={isLoading || !newComment.trim()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Send className="mr-2 h-4 w-4" />
                Comment
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
