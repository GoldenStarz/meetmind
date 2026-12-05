import Button from "./Button";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

/** Error panel with an optional retry button, used when a fetch fails. */
export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <p className="text-2xl" aria-hidden>⚠️</p>
      <p className="mt-2 font-medium text-red-700">Something went wrong</p>
      <p className="mt-1 text-sm text-red-600">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
