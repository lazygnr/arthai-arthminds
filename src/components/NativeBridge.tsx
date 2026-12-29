import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WifiOff } from "lucide-react";
import { initNativeAndroid, useNetworkOnline } from "@/lib/native";

export function NativeBridge() {
  const navigate = useNavigate();
  const online = useNetworkOnline();

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void initNativeAndroid((path) => {
      navigate(path);
    }).then((fn) => {
      cleanup = fn;
    });
    return () => {
      cleanup?.();
    };
  }, [navigate]);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-center gap-2 bg-amber-500/95 text-black px-3 py-1.5 text-xs font-medium shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>You are offline. Some AI and sync features require an internet connection.</span>
    </div>
  );
}
