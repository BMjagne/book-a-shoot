import { useState } from "react";
import PhotoGrid from "./PhotoGrid";

export default function BookingGalleryPanel({
  bookingId,
  photos,
  isLoading,
  error,
  onOpen,
  canDelete = false,
  deletingPhotoId = null,
  onDeletePhoto,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggle = async () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen && onOpen) {
      await onOpen(bookingId);
    }
  };

  const countLabel = Array.isArray(photos) ? ` (${photos.length})` : "";

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <button
        type="button"
        onClick={handleToggle}
        className="flex w-full items-center justify-between text-left text-sm font-medium text-gray-800"
      >
        <span>
          Photos{countLabel}
        </span>
        <span className="text-xs text-gray-500">
          {isOpen ? "Hide gallery" : "View gallery"}
        </span>
      </button>

      {isOpen && (
        <div className="mt-3">
          {isLoading && (
            <p className="text-sm text-gray-500">Loading photos...</p>
          )}
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
          {!isLoading && !error && (
            <PhotoGrid
              photos={photos || []}
              canDelete={canDelete}
              deletingPhotoId={deletingPhotoId}
              onDeletePhoto={
                onDeletePhoto
                  ? (photoId) => onDeletePhoto(bookingId, photoId)
                  : undefined
              }
            />
          )}
        </div>
      )}
    </div>
  );
}