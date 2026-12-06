import { AgentModeSetting, AgentPersonaForm, AgentToolList, TestChat } from '@/features/agent'

export function AgentPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>Agent</h1>
        <p className="text-muted-foreground">
          When Urpi answers your clients on WhatsApp, how it writes and what it may do. Try it before you turn it on.
        </p>
      </header>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h2>When it answers</h2>
            <AgentModeSetting />
          </section>
          <section className="flex flex-col gap-3">
            <h2>How it writes</h2>
            <AgentPersonaForm />
          </section>
          <section className="flex flex-col gap-3">
            <h2>What it may do</h2>
            <AgentToolList />
          </section>
        </div>
        {/* Beside the settings on wide screens, so a change is tried at once */}
        <section className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
          <h2>Try it</h2>
          <TestChat />
        </section>
      </div>
    </div>
  )
}
