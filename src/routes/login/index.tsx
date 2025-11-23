import { $, component$ } from "@builder.io/qwik";
import { GoogleSignIn } from "~/components/GoogleSignIn";
import { googleSignIn } from "~/lib/server/api/auth";

export default component$(() => {
  const appName = import.meta.env.PUBLIC_APP_NAME;

  const handleIdToken = $(async (token: string) => {
    console.log("Login with id token: ", token);
    const res = await googleSignIn(token);
    console.log("google sign in response: ", res);
  });

  return (
    <>
      <main class="flex flex-col items-center justify-center">
        <header class="py-10">
          <h1 class="text-center text-4xl font-bold">{appName}</h1>
        </header>

        <section class="my-10 max-w-md text-justify">
          <p class="text-lg">
            {appName} is a simple, safe, and spontaneous video chat platform
            that pairs you with random strangers around the world — no profiles,
            no swiping, no waiting. Just one click, and you’re live with someone
            new.
          </p>

          <br />

          <p>
            Whether you’re curious about different cultures, want to practice a
            language, or just need a real human moment in your day, WinkApp
            brings authentic, unfiltered connections to your screen. Each chat
            is anonymous, temporary, and entirely yours to control.
          </p>
        </section>

        <div class="flex justify-center p-5">
          <GoogleSignIn handleIdToken={handleIdToken} />
        </div>
      </main>
    </>
  );
});
