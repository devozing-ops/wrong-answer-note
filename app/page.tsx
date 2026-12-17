import { Suspense } from "react";
import NoteList from "@/components/NoteList";
import { Spinner } from "@/components/ui";

export default function Home() {
  return (
    <Suspense fallback={<Spinner />}>
      <NoteList />
    </Suspense>
  );
}
