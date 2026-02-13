import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Users, LogOut, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface ZoomParticipant {
  userId: number;
  userName: string;
}

const Meeting = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const meetingId = searchParams.get("meetingId") || "";
  const userName = searchParams.get("name") || "User";
  const password = searchParams.get("password") || "";

  const sdkRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<any>(null);
  const [status, setStatus] = useState<"loading" | "joining" | "joined" | "error">("loading");
  const [error, setError] = useState("");
  const [participants, setParticipants] = useState<ZoomParticipant[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const parseError = (err: unknown): string => {
    if (typeof err === "string") return err;
    if (err && typeof err === "object") {
      const e = err as Record<string, unknown>;
      if (e.reason && typeof e.reason === "string") return e.reason;
      if (e.message && typeof e.message === "string") return e.message;
      if (e.errorCode) return `Error code: ${e.errorCode}`;
    }
    return "An unexpected error occurred";
  };

  const getSignatureAndKey = useCallback(async () => {
    const { data, error } = await supabase.functions.invoke("zoom-signature", {
      body: { meetingNumber: meetingId, role: 0 },
    });
    if (error) throw new Error(parseError(error));
    return { signature: data.signature as string, sdkKey: data.sdkKey as string };
  }, [meetingId]);

  useEffect(() => {
    if (!meetingId) {
      navigate("/");
      return;
    }

    let mounted = true;

    const initZoom = async () => {
      try {
        setStatus("loading");

        const ZoomMtgEmbedded = (await import("@zoom/meetingsdk/embedded")).default;
        const client = ZoomMtgEmbedded.createClient();
        clientRef.current = client;

        if (!sdkRef.current) return;

        await client.init({
          zoomAppRoot: sdkRef.current,
          language: "en-US",
          patchJsMedia: true,
          leaveOnPageUnload: true,
        });

        setStatus("joining");
        const { signature, sdkKey } = await getSignatureAndKey();

        await client.join({
          sdkKey,
          signature,
          meetingNumber: meetingId,
          userName,
          password,
        });

        if (!mounted) return;
        setStatus("joined");

        // Get initial participants
        try {
          const attendees = client.getAttendeeslist();
          if (attendees) setParticipants(attendees.map(a => ({ userId: a.userId, userName: a.userName })));
        } catch {
          // SDK may not support this method in all versions
        }

        // Listen for participant changes
        client.on("user-added", () => {
          try {
            const list = client.getAttendeeslist();
            if (list) setParticipants(list.map(a => ({ userId: a.userId, userName: a.userName })));
          } catch {}
        });

        client.on("user-removed", () => {
          try {
            const list = client.getAttendeeslist();
            if (list) setParticipants(list.map(a => ({ userId: a.userId, userName: a.userName })));
          } catch {}
        });
      } catch (err) {
        if (!mounted) return;
        setError(parseError(err));
        setStatus("error");
      }
    };

    initZoom();

    return () => {
      mounted = false;
      if (clientRef.current) {
        try {
          clientRef.current.leaveMeeting();
        } catch {}
      }
    };
  }, [meetingId, userName, password, navigate, getSignatureAndKey]);

  const handleLeave = () => {
    try {
      clientRef.current?.leaveMeeting();
    } catch {}
    navigate("/");
  };

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden">
      {/* Main meeting area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-display text-foreground">Meeting {meetingId}</span>
            {status === "joined" && (
              <span className="flex items-center gap-1.5 text-xs text-zoom-success">
                <span className="h-2 w-2 rounded-full bg-zoom-success animate-pulse-ring" />
                Connected
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Users className="h-4 w-4" />
              <span className="ml-1 text-xs">{participants.length}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLeave}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* SDK Container */}
        <div className="relative flex-1">
          <div ref={sdkRef} className="absolute inset-0" />

          {/* Loading / Error overlays */}
          {(status === "loading" || status === "joining") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">
                {status === "loading" ? "Initializing SDK..." : "Joining meeting..."}
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/90 backdrop-blur-sm px-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
                <AlertCircle className="h-7 w-7 text-destructive" />
              </div>
              <div className="text-center max-w-sm">
                <h2 className="text-lg font-display font-semibold text-foreground mb-1">Failed to Join</h2>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button onClick={() => navigate("/")} variant="outline" className="mt-2">
                Back to Home
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Participants sidebar */}
      {sidebarOpen && (
        <div className="w-64 border-l border-border bg-zoom-sidebar flex flex-col">
          <div className="flex h-14 items-center gap-2 border-b border-border px-4">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              Participants ({participants.length})
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {participants.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center mt-8">
                {status === "joined" ? "No participants yet" : "Waiting to connect..."}
              </p>
            ) : (
              participants.map((p) => (
                <div
                  key={p.userId}
                  className="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-zoom-surface-hover transition-colors"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-medium">
                    {p.userName?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <span className="text-sm text-secondary-foreground truncate">{p.userName}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Meeting;
