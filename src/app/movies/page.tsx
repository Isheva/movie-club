import { Suspense } from "react";
import Catalog from "./Catalog";

export const metadata = { title: "All Christmas Movies" };

export default function MoviesPage() {
  return (
    <Suspense fallback={<div className="container-x py-16"><div className="skeleton h-96 rounded-3xl" /></div>}>
      <Catalog />
    </Suspense>
  );
}
