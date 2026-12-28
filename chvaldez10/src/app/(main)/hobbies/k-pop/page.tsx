import { Suspense } from "react";
import { pageMetadata } from "@/lib/pageMetadata";
import { arenas } from "@/components/hobbies/arena/arena-config";
import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { api } from "@convex/_generated/api";
import KpopConcert from "@/components/hobbies/k-pop/KpopConcert";
import KpopPlayer from "@/components/hobbies/k-pop/KpopPlayer";
import KpopStage from "@/components/hobbies/k-pop/KpopStage";
import DelayedLoadingMessage from "@/components/ui/DelayedLoadingMessage";
import styles from "@/components/hobbies/k-pop/kpop-concert.module.css";

export const metadata = pageMetadata({
  title: "K-pop | Christian Valdez",
  description: "The K-pop groups and songs I keep coming back to.",
  image: { src: arenas.concert.src, alt: "A K-pop concert arena" },
});

export default function KpopPage() {
  return (
    <Suspense
      fallback={
        <KpopConcert stage={<KpopStage previewEnabled={false} />}>
          <div className={styles.empty}>
            <h2 id="songs-heading">Setlist</h2>
            <DelayedLoadingMessage className="text-sm">
              Loading songs…
            </DelayedLoadingMessage>
          </div>
        </KpopConcert>
      }
    >
      <KpopSetlistContent />
    </Suspense>
  );
}

async function KpopSetlistContent() {
  await connection();
  const groups = await fetchQuery(api.kpop.listGroups, {}).catch(
    (error: unknown) => {
      console.error("Could not load K-pop songs", error);
      return null;
    },
  );
  const featured = groups?.filter(({ songs }) => songs.length > 0);

  return <KpopPlayer groups={featured ?? []} unavailable={groups === null} />;
}
