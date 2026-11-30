import { Skeleton } from "../components/ui/Skeleton";
import { Spinner } from "../components/ui/Progress";

export const metadata = { title: "Loading" };

export default function LoaderPage() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16" aria-busy="true">
      <Spinner label="Loading" className="mb-6" />
      <div className="w-full max-w-prose space-y-3" aria-hidden>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}
