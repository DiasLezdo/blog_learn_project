import { ErrorView } from "@/app/components/layout/ErrorView";

export const metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <ErrorView
      code="500"
      title="The server stumbled"
      description="Something went wrong on our side while handling your request. Please try again in a moment."
    />
  );
}
