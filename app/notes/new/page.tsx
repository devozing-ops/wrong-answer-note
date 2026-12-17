import { Suspense } from "react";
import NewNote from "@/components/NewNote";
import { Spinner } from "@/components/ui";

export default function NewNotePage() {
  return (
    <Suspense fallback={<Spinner />}>
      <NewNote />
    </Suspense>
  );
}
