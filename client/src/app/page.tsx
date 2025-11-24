import Container from "@/components/container";
import Header from "@/components/header";
import { ResumeCards } from "@/components/resume-cards";
import { ResumeTable } from "@/components/resume-table";

export default function Home() {
  return (
    <Container>
      <Header />
      <main className="flex flex-col items-center py-8 md:py-12 space-y-12">
        <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
          <h1 className="text-4xl font-bold tracking-tight">
            Resume Dashboard
          </h1>
        </div>

        <section className="w-full max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">
              Featured Resumes
            </h2>
          </div>
          <ResumeCards />
        </section>

        <section className="w-full max-w-5xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">
              All Resumes
            </h2>
          </div>
          <ResumeTable />
        </section>
      </main>
    </Container>
  );
}
