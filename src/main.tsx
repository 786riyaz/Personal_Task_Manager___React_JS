import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import Main, { Login } from "./App";
import { sb, authHash } from "./lib";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./index.css";
import { PasswordInput } from "./PasswordInput";
const qc = new QueryClient();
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
<PasswordInput required minLength={6} autoComplete="new-password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
<button className="btn">Save password</button>
<p role="alert">{msg}</p>
</form>
);
}
function Root() {
const [session, setSession] = useState<Session | null>();
const [recover, setRecover] = useState(authHash.get("type") === "recovery");
const [linkError] = useState(authHash.get("error_description") ?? "");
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
createRoot(document.getElementById("root")!).render(
<QueryClientProvider client={qc}>
<Root />
</QueryClientProvider>,
);

// keeps the app opening offline and lets phones show notifications
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("Service worker", e));
