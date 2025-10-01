'use client';

import { useState } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Textarea } from './ui/textarea';
import { trpc } from '../src/lib/trpc/client';
import { toast } from 'sonner';

interface ReportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportedUserId: string;
  reportedUserName: string;
}

export function ReportDialog({
  open,
  onOpenChange,
  reportedUserId,
  reportedUserName,
}: ReportDialogProps) {
  const [reason, setReason] = useState('inappropriate_content');
  const [details, setDetails] = useState('');

  const reportMutation = trpc.report.reportUser.useMutation({
    onSuccess: () => {
      toast.success('Report submitted successfully');
      onOpenChange(false);
      setReason('inappropriate_content');
      setDetails('');
    },
    onError: () => {
      toast.error('Failed to submit report');
    },
  });

  const handleSubmit = () => {
    reportMutation.mutate({
      reportedUserId,
      reason: reason as any,
      details: details || undefined,
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Report {reportedUserName}</AlertDialogTitle>
          <AlertDialogDescription>
            Please select the reason for reporting this user. Our team will review your report.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Reason</Label>
            <RadioGroup value={reason} onValueChange={setReason}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="inappropriate_content" id="inappropriate_content" />
                <Label htmlFor="inappropriate_content" className="font-normal cursor-pointer">
                  Inappropriate content
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fake_profile" id="fake_profile" />
                <Label htmlFor="fake_profile" className="font-normal cursor-pointer">
                  Fake profile
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="harassment" id="harassment" />
                <Label htmlFor="harassment" className="font-normal cursor-pointer">
                  Harassment
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="scam" id="scam" />
                <Label htmlFor="scam" className="font-normal cursor-pointer">
                  Scam or fraud
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="other" id="other" />
                <Label htmlFor="other" className="font-normal cursor-pointer">
                  Other
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="details">Additional details (optional)</Label>
            <Textarea
              id="details"
              placeholder="Provide more information about your report..."
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">{details.length}/500</p>
          </div>
        </div>

        <AlertDialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={reportMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={reportMutation.isPending}
          >
            {reportMutation.isPending ? 'Submitting...' : 'Submit Report'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

