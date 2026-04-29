import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, CalendarDays, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function SchedulePost() {
  const { postId } = useParams();
  const [selectedDate, setSelectedDate] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSchedule = async () => {
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }
    const scheduleDate = new Date(selectedDate);
    if (scheduleDate <= new Date()) {
      toast.error('Schedule date must be in the future');
      return;
    }
    setLoading(true);
    try {
      await postAPI.schedulePost(postId, { scheduledPublished: scheduleDate.toISOString() });
      setSuccess(true);
      toast.success('Post scheduled successfully!');
      setTimeout(() => navigate(`/posts/${postId}`), 2000);
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to schedule post');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4" data-testid="schedule-success">
        <div className="text-center">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" strokeWidth={1.5} />
          <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>Post Scheduled!</h1>
          <p className="text-muted-foreground">Redirecting to post...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-12" data-testid="schedule-post-page">
      <h1 className="text-3xl font-bold tracking-tight mb-2" style={{ fontFamily: "'Playfair Display', serif" }} data-testid="schedule-post-title">
        Schedule Post
      </h1>
      <p className="text-muted-foreground mb-8">Choose when to publish your post</p>

      <div className="flex flex-col items-center gap-6">
        <div className="rounded-lg border bg-card p-4" data-testid="schedule-calendar">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={(date) => date < new Date()}
            className="rounded-md"
          />
        </div>

        {selectedDate && (
          <p className="text-sm text-muted-foreground flex items-center gap-2" data-testid="selected-date">
            <CalendarDays className="h-4 w-4" strokeWidth={1.5} />
            Publishing on {selectedDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        )}

        <div className="flex gap-3">
          <Button onClick={handleSchedule} disabled={loading || !selectedDate} className="gap-2 px-8" data-testid="confirm-schedule-button">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarDays className="h-4 w-4" strokeWidth={1.5} />}
            Schedule
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)} data-testid="cancel-schedule-button">Cancel</Button>
        </div>
      </div>
    </div>
  );
}
