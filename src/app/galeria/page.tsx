import type { Metadata } from "next";
import { getAlbums } from "@/lib/data";
import { EmptyState, PageHero } from "@/components/ui";

export const revalidate = 60;
export const metadata: Metadata = { title: "Galeria" };

export default async function GaleriaPage() {
  const albums = (await getAlbums()).filter((a) => a.photos.length > 0);
  return (
    <>
      <PageHero title="Galeria" subtitle="Momentos da atlética." />
      <section className="container-page section space-y-16">
        {albums.length === 0 ? (
          <EmptyState text="As fotos aparecerão aqui em breve." />
        ) : (
          albums.map((a) => (
            <div key={a.id}>
              <h2 className="text-xl font-bold">{a.title}</h2>
              {a.description && <p className="mt-1 text-sm text-muted">{a.description}</p>}
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {a.photos.map((p) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={p.id}
                    src={p.image_url}
                    alt={`Foto do álbum ${a.title}`}
                    loading="lazy"
                    className="aspect-square w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
