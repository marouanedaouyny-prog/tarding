"use client";

export function Gallery() {
  // Sample gallery items - in a real app, these would come from an API or CMS
  const galleryItems = [
    { id: 1, city: "Paris", theme: "sunset" },
    { id: 2, city: "Tokyo", theme: "japanese_ink" },
    { id: 3, city: "New York", theme: "noir" },
    { id: 4, city: "Marrakech", theme: "terracotta" },
    { id: 5, city: "Sydney", theme: "ocean" },
    { id: 6, city: "Rome", theme: "warm_beige" },
    { id: 7, city: "London", theme: "midnight_blue" },
    { id: 8, city: "Barcelona", theme: "contrast_zones" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {galleryItems.map((item) => (
        <button
          key={item.id}
          onClick={() => {
            // TODO: Navigate to editor with pre-filled values
            alert(`Loading ${item.city} with ${item.theme} theme...`);
          }}
          className="aspect-w-1 aspect-h-1 bg-gray-200 rounded overflow-hidden hover:scale-105 transition-transform dark:bg-zinc-700"
        >
          <div className="h-full w-full bg-gray-300 dark:bg-zinc-600 flex items-center justify-center">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {item.city}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}