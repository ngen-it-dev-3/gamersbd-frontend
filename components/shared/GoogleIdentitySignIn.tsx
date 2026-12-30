"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useUserAuth } from "@/app/contexts/UserAuthContext";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdentityApi {
  initialize: (options: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select: boolean;
    use_fedcm_for_prompt: boolean;
  }) => void;
  prompt: () => void;
  renderButton: (
    container: HTMLElement,
    options: {
      theme: "outline";
      size: "large";
      shape: "rectangular";
      text: "continue_with";
      width: number;
    },
  ) => void;
  disableAutoSelect: () => void;
}

type GoogleIdentityWindow = Window & {
  google?: {
    accounts: {
      id: GoogleIdentityApi;
    };
  };
};

declare global {
  interface Window {
    gamersbdGooglePrompt?: () => void;
    gamersbdGoogleRenderButton?: (container: HTMLElement) => void;
    gamersbdGoogleDisableAutoSelect?: () => void;
    gamersbdGoogleCredentialHandler?: (credential: string) => void;
    gamersbdGoogleInitializedClientId?: string;
  }
}

const SCRIPT_ID = "google-identity-services";
const READY_EVENT = "gamersbd:google-identity-ready";

export function GoogleIdentitySignIn() {
  const { googleLogin, isLoading, user } = useUserAuth();
  const router = useRouter();
  const pathname = usePathname();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const [apiReady, setApiReady] = useState(false);
  const promptAttempted = useRef(false);
  const loginInProgress = useRef(false);
  const latestAuth = useRef({ googleLogin, pathname, router });

  useEffect(() => {
    latestAuth.current = { googleLogin, pathname, router };
  }, [googleLogin, pathname, router]);

  useEffect(() => {
    if (!clientId) return;

    let disposed = false;
    const handleCredential = async (credential: string) => {
      if (loginInProgress.current) return;
      loginInProgress.current = true;
      try {
        await latestAuth.current.googleLogin(credential);
        if (latestAuth.current.pathname === "/auth") {
          latestAuth.current.router.push("/dashboard");
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Google sign-in failed");
      } finally {
        loginInProgress.current = false;
      }
    };

    const initialize = () => {
      const browserWindow = window as GoogleIdentityWindow;
      if (disposed || !browserWindow.google?.accounts.id) return;

      window.gamersbdGoogleCredentialHandler = handleCredential;
      if (window.gamersbdGoogleInitializedClientId !== clientId) {
        const signedOut = sessionStorage.getItem("gamersbd_google_signed_out") === "1";
        browserWindow.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: !signedOut,
          use_fedcm_for_prompt: true,
          callback: ({ credential }) =>
            window.gamersbdGoogleCredentialHandler?.(credential),
        });
        window.gamersbdGoogleInitializedClientId = clientId;
      }

      window.gamersbdGooglePrompt = () =>
        (window as GoogleIdentityWindow).google?.accounts.id.prompt();
      window.gamersbdGoogleRenderButton = (container) =>
        (window as GoogleIdentityWindow).google?.accounts.id.renderButton(container, {
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "continue_with",
          width: Math.max(200, Math.floor(container.getBoundingClientRect().width)),
        });
      window.gamersbdGoogleDisableAutoSelect = () =>
        (window as GoogleIdentityWindow).google?.accounts.id.disableAutoSelect();
      setApiReady(true);
      window.dispatchEvent(new Event(READY_EVENT));
    };

    const existingScript = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if ((window as GoogleIdentityWindow).google?.accounts.id) {
      initialize();
    } else if (existingScript) {
      existingScript.addEventListener("load", initialize, { once: true });
    } else {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", initialize, { once: true });
      script.addEventListener(
        "error",
        () => toast.error("Google sign-in could not be loaded"),
        { once: true },
      );
      document.head.appendChild(script);
    }

    return () => {
      disposed = true;
      if (window.gamersbdGoogleCredentialHandler === handleCredential) {
        delete window.gamersbdGoogleCredentialHandler;
      }
      delete window.gamersbdGooglePrompt;
      delete window.gamersbdGoogleRenderButton;
      delete window.gamersbdGoogleDisableAutoSelect;
    };
  }, [clientId]);

  useEffect(() => {
    if (!apiReady || isLoading || user || promptAttempted.current) return;
    promptAttempted.current = true;
    if (sessionStorage.getItem("gamersbd_google_signed_out") !== "1") {
      window.gamersbdGooglePrompt?.();
    }
  }, [apiReady, isLoading, user]);

  return null;
}

export function GoogleSignInButton() {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!clientId) return;
    const renderButton = () => {
      if (!containerRef.current || !window.gamersbdGoogleRenderButton) return;
      containerRef.current.replaceChildren();
      window.gamersbdGoogleRenderButton(containerRef.current);
    };
    renderButton();
    window.addEventListener(READY_EVENT, renderButton);
    return () => window.removeEventListener(READY_EVENT, renderButton);
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div
      ref={containerRef}
      className="flex min-h-11 w-full justify-center overflow-hidden rounded-xl"
      aria-label="Continue with Google"
    />
  );
}
