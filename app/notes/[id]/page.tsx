import { Suspense } from "react";
import NoteDetail from "@/components/NoteDetail";
import { Spinner } from "@/components/ui";

export default function NoteDetailPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <NoteDetail />
    </Suspense>
  );
}
