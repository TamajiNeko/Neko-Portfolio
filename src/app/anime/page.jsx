import { AnimeFlipGrid } from "../../../components/AnimeFlipCard";
import { ANIME_WATCHLIST } from "@/lib/data";

export default function AnimePage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Favorite anime
        </h1>
        <p className="text-sm text-muted-foreground">
          All-time favorite series and stories I keep coming back to.
        </p>
      </header>

      {/* 3-Column Poster Grid */}
      <AnimeFlipGrid items={ANIME_WATCHLIST} />
    </div>
  );
}
