/** YouTube bağlantısından video kimliğini çıkarır (watch, youtu.be, shorts, embed, live). */
export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.trim().match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** Makale görseli: kapak yoksa videonun kapağı */
export function articleImage(a: { coverURL?: string; videoURL?: string }): string {
  if (a.coverURL) return a.coverURL;
  const id = youtubeId(a.videoURL);
  return id ? youtubeThumb(id) : "";
}
