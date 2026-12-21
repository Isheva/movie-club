import Link from "next/link";
import { Snowman } from "@/components/Illustrations";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <Snowman className="h-44 w-44" />
      <h1 className="h-display mt-4 text-4xl">This page went missing in the snow</h1>
      <p className="mt-2 text-cream-300/80">Rudolph couldn&apos;t find it either.</p>
      <Link href="/" className="btn-gold mt-6">
        Back to the club
      </Link>
    </div>
  );
}
