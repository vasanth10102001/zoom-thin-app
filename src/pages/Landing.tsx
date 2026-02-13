import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Video, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Landing = () => {
  const [meetingId, setMeetingId] = useState("");
  const navigate = useNavigate();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = meetingId.trim().replace(/\s/g, "");
    if (!trimmed) return;
    navigate(`/join?meetingId=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Logo / Brand */}
        <div className="mb-10 flex flex-col items-center gap-3">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <Video className="h-8 w-8 text-primary-foreground" />
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-zoom-success border-2 border-background" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-display">
            Zoom Client
          </h1>
          <p className="text-sm text-muted-foreground">
            Join a meeting from your browser
          </p>
        </div>

        {/* Meeting ID Form */}
        <form onSubmit={handleJoin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="meetingId" className="text-sm font-medium text-secondary-foreground">
              Meeting ID
            </label>
            <Input
              id="meetingId"
              type="text"
              placeholder="Enter meeting ID or link"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
              className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
            />
          </div>

          <Button
            type="submit"
            disabled={!meetingId.trim()}
            className="h-12 w-full bg-primary text-primary-foreground hover:bg-zoom-blue-hover font-medium text-base gap-2 transition-all"
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Your meeting ID is provided by the host
        </p>
      </div>
    </div>
  );
};

export default Landing;
