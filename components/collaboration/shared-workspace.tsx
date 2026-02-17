'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PresenceIndicator } from '@/components/collaboration/presence-indicator';
import { FileText, Eye, Edit2, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Document {
  id: number;
  name: string;
  type: 'doc' | 'spreadsheet' | 'presentation';
  editor: string;
  lastModified: string;
  collaborators: Array<{ name: string; color: string }>;
}

export function SharedWorkspace() {
  const [documents] = useState<Document[]>([
    {
      id: 1,
      name: 'Project Requirements',
      type: 'doc',
      editor: 'Sarah Smith',
      lastModified: '2 hours ago',
      collaborators: [
        { name: 'John', color: 'bg-blue-500' },
        { name: 'Mike', color: 'bg-green-500' },
      ],
    },
    {
      id: 2,
      name: 'Budget Spreadsheet',
      type: 'spreadsheet',
      editor: 'Mike Johnson',
      lastModified: '1 hour ago',
      collaborators: [
        { name: 'Sarah', color: 'bg-purple-500' },
        { name: 'Emma', color: 'bg-pink-500' },
      ],
    },
    {
      id: 3,
      name: 'Q2 Presentation',
      type: 'presentation',
      editor: 'Emma Wilson',
      lastModified: '30 minutes ago',
      collaborators: [{ name: 'John', color: 'bg-blue-500' }],
    },
  ]);

  const getTypeIcon = (type: string) => {
    if (type === 'doc') {
      return <FileText className="h-5 w-5 text-blue-500" />;
    }
    return <FileText className="h-5 w-5 text-green-500" />;
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-foreground">Shared Documents</CardTitle>
          <Button size="sm" className="bg-primary hover:bg-primary/90">
            <FileText className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg border border-border bg-secondary p-4 hover:bg-secondary/50 transition-colors group"
            >
              <div className="flex items-center gap-4 flex-1">
                {getTypeIcon(doc.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">
                    {doc.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      Edited by {doc.editor}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {doc.lastModified}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {doc.collaborators.map((collaborator, idx) => (
                    <div
                      key={idx}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border border-card text-xs font-semibold text-white ${collaborator.color}`}
                      title={collaborator.name}
                    >
                      {collaborator.name.charAt(0)}
                    </div>
                  ))}
                </div>
                <div className="hidden group-hover:flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
