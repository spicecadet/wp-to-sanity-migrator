import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-950 py-16">
      <SignUp />
    </main>
  );
}
