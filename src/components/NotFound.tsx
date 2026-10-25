import Link from "@/components/Link";

export default function NotFound() {
  return (
    <div className="page-x flex min-h-[70vh] flex-col justify-center py-20">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-serif text-5xl tracking-tight sm:text-6xl">This page doesn't exist.</h1>
      <p className="mt-4 max-w-md text-lg text-muted">The link may be from an older version of this site.</p>
      <div className="mt-8">
        <Link to="/" className="btn-primary">
          Back to the homepage
        </Link>
      </div>
    </div>
  );
}
