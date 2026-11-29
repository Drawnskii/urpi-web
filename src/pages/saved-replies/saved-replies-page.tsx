import { AddSavedReplyForm, SavedReplyList } from '@/features/chats'

export function SavedRepliesPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>Saved replies</h1>
        <p className="text-muted-foreground">
          Answers your team repeats. In a chat, type / to insert one, then change it as you like before sending.
        </p>
      </header>
      <div className="grid gap-10 md:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-3">
          <h2>New reply</h2>
          <AddSavedReplyForm />
        </section>
        <section className="flex min-w-0 flex-col gap-3">
          <h2>Your replies</h2>
          <SavedReplyList />
        </section>
      </div>
    </div>
  )
}
