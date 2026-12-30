export function getCloudinaryThumbnailUrl(url, transforms = "f_auto,q_auto,w_800") {
  if (!url || typeof url !== "string") return "";
  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  return `${url.slice(0, idx + marker.length)}${transforms}/${url.slice(idx + marker.length)}`;
}