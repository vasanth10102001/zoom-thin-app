import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { User, Lock, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Join = () => {
  const [searchParams] = useSearchParams();
  const meetingId = searchParams.get("meetingId") || "";
  const [name, setName] = useState("");
  const [passcode, setPasscode] = useState("");
  const navigate = useNavigate();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const params = new URLSearchParams({
      meetingId,
      name: name.trim(),
      ...(passcode.trim() && { password: passcode.trim() }),
    });
    navigate(`/meeting?${params.toString()}`);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        {/* Back button */}
        <button
          onClick={() => navigate("/")}
          className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-bold text-foreground font-display mb-1">
            Join Meeting
          </h1>
          <p className="text-sm text-muted-foreground font-mono">
            ID: {meetingId}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleJoin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium text-secondary-foreground flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-muted-foreground" />
              Your Name
            </label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your display name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="passcode" className="text-sm font-medium text-secondary-foreground flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
              Passcode
              <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <Input
              id="passcode"
              type="password"
              placeholder="Meeting passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="h-12 bg-secondary border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary"
            />
          </div>

          <Button
            type="submit"
            disabled={!name.trim()}
            className="h-12 w-full bg-primary text-primary-foreground hover:bg-zoom-blue-hover font-medium text-base gap-2 transition-all"
          >
            Join Meeting
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Join;
