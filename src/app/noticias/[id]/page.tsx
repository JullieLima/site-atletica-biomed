import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getNewsItem } from "@/lib/data";

export const revalidate = 60;

export default async function NoticiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = await getNewsItem(id);
  if (!n) notFound();

  return (
    <article className="container-page max-w-3xl pb-8 pt-14 sm:pt-20">
      <Link href="/noticias" className="text-sm text-muted transition hover:text-ink">
        ← Notícias
      </Link>
      <p className="mt-8 text-xs text-muted">{formatDate(n.published_at)}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{n.title}</h1>
      {n.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={n.image_url} alt="" className="mt-8 w-full rounded-2xl object-cover" />
      )}
      {n.summary && <p className="mt-8 text-lg text-muted">{n.summary}</p>}
      {n.body && <div className="mt-6 whitespace-pre-line leading-relaxed text-ink/90">{n.body}</div>}
    </article>
  );
}
