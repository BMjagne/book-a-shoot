import { getCloudinaryThumbnailUrl } from "../utils/cloudinaryUrl";

export default function PhotoGrid({
  photos = [],
  canDelete = false,
  deletingPhotoId = null,
  onDeletePhoto,
}) {
  if (!photos.length) {
    return (
      <p className="text-sm text-gray-500">
        No photos uploaded for this booking yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {photos.map((photo) => {
        const photoId = photo._id || photo.id;
        const thumbUrl = getCloudinaryThumbnailUrl(photo.url);
        const isDeleting = deletingPhotoId === photoId;

        return (
          <figure
            key={photoId}
            className="group overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            <a
              href={photo.url}
              target="_blank"
              rel="noreferrer"
              className="block aspect-square overflow-hidden bg-gray-100"
            >
              <img
                src={thumbUrl}
                alt={photo.caption || "Session photo"}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
            </a>

            <figcaption className="flex items-center justify-between gap-2 p-2 text-xs">
              <div className="min-w-0">
                <p className="truncate text-gray-700">
                  {photo.caption || "Full resolution"}
                </p>
                <a
                  href={photo.url}
                  download
                  className="text-gray-500 underline hover:text-gray-900"
                >
                  Open / Download
                </a>
              </div>

              {canDelete && onDeletePhoto && (
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDeletePhoto(photoId)}
                  className="shrink-0 rounded border border-red-200 px-2 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  {isDeleting ? "..." : "Delete"}
                </button>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}