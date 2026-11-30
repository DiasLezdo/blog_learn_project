import { ErrorView } from "./components/layout/ErrorView";

export default function NotFound() {
  return (
    <ErrorView
      code="404"
      title="This page wandered off"
      description="The link may be broken, or the story may have been unpublished. Try searching for what you were looking for."
    />
  );
}
