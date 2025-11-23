import {
  $,
  component$,
  QRL,
  useSignal,
  useTask$,
  useVisibleTask$,
} from "@builder.io/qwik";

declare global {
  interface Window {
    google: any;
  }
}

interface GoogleSignInHandle {
  handleIdToken?: QRL<(idToken: string) => void>;
}

export const GoogleSignIn = component$<GoogleSignInHandle>((props) => {
  const scriptLoaded = useSignal(false);
  const googleBtnRef = useSignal<HTMLDivElement>();

  const CLIENT_ID = import.meta.env.PUBLIC_GOOGLE_CLIENT_ID;

  const handleCredentialResponse = $((response: any) => {
    const idToken = response.credential;
    if (idToken) {
      props.handleIdToken?.(idToken);
    } else {
      console.error("Missing credential in Google response");
    }
  });

  const initializeGoogle = $(() => {
    try {
      console.log("Starting Google init..."); // Temp debug

      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: handleCredentialResponse,
        auto_select: true,
        cancel_on_tap_outside: true,
      });

      window.google.accounts.id.renderButton(
        document.getElementById("googleBtn"),
        {
          theme: "outline",
          size: "large",
          text: "signin_with",
        },
      );

      // Render button FIRST (after init)
      // window.google.accounts.id.renderButton(googleBtnRef.value, {
      //   theme: "outline",
      //   size: "large",
      //   text: "signin_with",
      // });

      // THEN prompt for One Tap
      window.google.accounts.id.prompt();

      console.log("Google button rendered successfully");
    } catch (error: any) {
      console.error("Google init/render error:", error.message || error);
    }
  });

  useVisibleTask$(
    ({ cleanup }) => {
      if (scriptLoaded.value) return; // Avoid reloads

      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;

      script.onload = () => {
        console.log("GIS script loaded, polling for google API...");

        initializeGoogle();
      };

      script.onerror = (e) => {
        console.error("Failed to load GIS script:", e);
      };

      document.head.appendChild(script);

      cleanup(() => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      });
    },
    { strategy: "document-ready" },
  );

  // React to signals only when BOTH ready, then init/render
  useTask$(({ track }) => {
    // Early return on initial pre-render (no signals ready yet)
    if (!scriptLoaded.value && !googleBtnRef.value) return;

    track(() => scriptLoaded.value);
    track(() => !!googleBtnRef.value); // Ensures ref is attached
  });

  return (
    <>
      <div
        id="googleBtn"
        // Hide until rendered to avoid flash
      />
    </>
  );
});
