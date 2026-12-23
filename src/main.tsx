import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import Main, { Login } from "./App";
import { sb } from "./lib";
import "./index.css";

const qc = new QueryClient();

// Read before Supabase clears the link's hash
const fromResetLink = location.hash.includes("type=recovery");
const linkError = new URLSearchParams(location.hash.slice(1)).get("error_description");

function NewPassword({ done }: { done: () => void }) {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  return (
    <form
      className="hero w-[min(92vw,22rem)] mx-auto mt-20 flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();

        const { error } = await sb.auth.updateUser({ password });

        if (error) setMsg(error.message);
        else done();
      }}
    >
      <h1 className="text-2xl font-bold">Set a new password</h1>

      <input type="password" required minLength={6} autoComplete="new-password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />

      <button className="btn">Save password</button>

      <p role="alert">{msg}</p>
    </form>
  );
}

function Root() {
  const [session, setSession] = useState<Session | null>();

  const [recover, setRecover] = useState(fromResetLink);

  useEffect(() => {
    sb.auth.getSession().then((r) => setSession(r.data.session));

    const { data } = sb.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_OUT") qc.clear();

      if (event === "PASSWORD_RECOVERY") {
        setRecover(true);
      }

      setSession(s);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  if (!import.meta.env.VITE_SUPABASE_URL) {
    return <p className="p-6">Copy .env.example to .env, add your Supabase URL and key, then restart.</p>;
  }

  if (session === undefined) return null;

  if (session && recover) {
    return <NewPassword done={() => setRecover(false)} />;
  }

  return session ? (
    <Main key={session.user.id} uid={session.user.id} />
  ) : (
    <>
      {linkError && (
        <p role="alert" className="p-4 text-center">
          {linkError}. Use “Forgot password?” to get a new link.
        </p>
      )}

      <Login />
    </>
  );
}

// PWA Service Worker Registration
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const baseUrl = import.meta.env.BASE_URL;

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register(`${baseUrl}sw.js`, {
        scope: baseUrl,
      });

      console.log("PWA Service Worker registered:", registration.scope);

      // Cache application shell
      const cache = await caches.open("tasks-v1");

      await cache.add(baseUrl);

      console.log("PWA application shell cached");
    } catch (error) {
      console.error("PWA registration failed:", error);
    }
  });
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={qc}>
    <Root />
  </QueryClientProvider>,
);
