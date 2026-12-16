import { useEffect, useRef, useState, type ReactNode } from "react";
import mikLogoMask from "./assets/mik-logo-mask.png";
import {
  getModelGallery,
  getPublishedCollections,
  getSiblingModel,
  type Collection,
  type FashionModel,
} from "./content/collections";
import { useSiteContent } from "./content/SiteContent";

const goldSurface = {
  backgroundColor: "rgb(213, 188, 121)",
  backgroundImage:
    "linear-gradient(115deg, rgba(255,247,217,0) 16%, rgba(255,250,229,0.22) 50%, rgba(255,247,217,0) 84%)",
};

const SOFT_COLLECTION_ID = "hrejme-se-v-jemnosti";
const ROW_SIZE = 3;

function RowChevron({ direction }: { direction: "left" | "right" }) {
  const path = direction === "left" ? "M18 4 L6 24 L18 44" : "M6 4 L18 24 L6 44";
  return (
    <svg viewBox="0 0 24 48" className="h-10 w-5" fill="none" aria-hidden="true">
      <path d={path} stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ThreeAcross({
  length,
  render,
}: {
  length: number;
  render: (index: number) => ReactNode;
}) {
  const [start, setStart] = useState(0);
  const maxStart = Math.max(0, length - ROW_SIZE);
  useEffect(() => {
    setStart((current) => Math.min(current, maxStart));
  }, [maxStart]);
  const visible = Math.min(ROW_SIZE, length);
  const indexes = Array.from({ length: visible }, (_, offset) => start + offset);

  return (
    <div className={`relative mx-auto w-full max-w-[1040px] ${length > ROW_SIZE ? "px-10 sm:px-12" : ""}`}>
      {length > ROW_SIZE ? (
        <button
          type="button"
          aria-label="Předchozí fotografie"
          disabled={start === 0}
          onClick={() => setStart((value) => Math.max(0, value - 1))}
          className="absolute left-0 top-1/2 z-10 flex h-14 w-10 -translate-y-1/2 items-center justify-center text-[#c3a06b] transition-colors enabled:hover:text-[#e6d4ae] disabled:opacity-30"
        >
          <RowChevron direction="left" />
        </button>
      ) : null}
      <div className="grid grid-cols-3 gap-2 sm:gap-6 md:gap-8">
        {indexes.map((index) => (
          <div key={index} className="min-w-0">
            {render(index)}
          </div>
        ))}
      </div>
      {length > ROW_SIZE ? (
        <button
          type="button"
          aria-label="Další fotografie"
          disabled={start >= maxStart}
          onClick={() => setStart((value) => Math.min(maxStart, value + 1))}
          className="absolute right-0 top-1/2 z-10 flex h-14 w-10 -translate-y-1/2 items-center justify-center text-[#c3a06b] transition-colors enabled:hover:text-[#e6d4ae] disabled:opacity-30"
        >
          <RowChevron direction="right" />
        </button>
      ) : null}
    </div>
  );
}

function ModelCoverLink({ collection, model }: { collection: Collection; model: FashionModel }) {
  return (
    <a
      href={`#kolekce/${collection.slug}/${model.slug}`}
      className="group relative block aspect-[9/16] overflow-hidden border border-[#c3a06b] bg-black"
    >
      {model.coverImage ? (
        <img
          alt={model.name}
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          src={model.coverImage}
        />
      ) : (
        <p className="absolute inset-0 flex items-center justify-center px-3 font-['Manrope:SemiBold'] text-[11px] tracking-[2px] uppercase text-[#e6d4ae]/40 text-center">
          Připravujeme
        </p>
      )}
    </a>
  );
}

export function ModelCoverRow({ collection }: { collection: Collection }) {
  if (collection.id !== SOFT_COLLECTION_ID) {
    return (
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-3 gap-2 sm:gap-6 md:gap-8">
        {collection.models.map((model) => (
          <ModelCoverLink key={model.id} collection={collection} model={model} />
        ))}
      </div>
    );
  }

  return (
    <ThreeAcross
      length={collection.models.length}
      render={(index) => <ModelCoverLink collection={collection} model={collection.models[index]} />}
    />
  );
}

function setCollectionHash(collectionSlug: string, modelSlug?: string) {
  const hash = modelSlug ? `#kolekce/${collectionSlug}/${modelSlug}` : `#kolekce/${collectionSlug}`;
  if (window.location.hash !== hash) {
    window.location.hash = hash;
  }
}

export function CollectionsIndex() {
  const { content, collections: allCollections } = useSiteContent();
  const collections = getPublishedCollections(allCollections);

  return (
    <main className="min-h-[calc(100dvh-76px)] sm:min-h-[calc(100dvh-84px)] bg-black">
      <div className="px-5 sm:px-10 lg:px-20 py-16 lg:py-24">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-24 lg:gap-32">
          {collections.map((collection, collectionIndex) => (
            <article id={`kolekce-${collection.slug}`} key={collection.id} className="flex flex-col gap-10 lg:gap-16">
              <div className="flex flex-col gap-4 max-w-[700px]">
                <div className="flex items-center gap-3 text-[#f50067]">
                  <span aria-hidden className="h-px w-8 shrink-0 bg-current" />
                  <p className="font-['Manrope:Bold'] font-bold text-[12px] sm:text-[13px] tracking-[1.5px] sm:tracking-[2px] uppercase">
                    {collectionIndex === 0 ? content.featured.label : content.featured.otherLabel || "Kolekce 2026"}
                  </p>
                </div>
                <h1 className="font-['Cormorant_Garamond:Regular'] font-normal leading-[1.15] text-[#e6d4ae] text-[32px] sm:text-5xl lg:text-[64px] break-words">
                  {collection.name}
                </h1>
                {collection.intro ? (
                  <p className="font-['Manrope:Regular'] font-normal leading-[1.6] text-[#e6d4ae] text-[15px] sm:text-[18px] opacity-80">
                    {collection.intro}
                  </p>
                ) : null}
              </div>
              <ModelCoverRow collection={collection} />
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export function CollectionPage({
  collection,
  modelSlug,
}: {
  collection: Collection;
  modelSlug: string | null;
}) {
  const { content, collections: allCollections } = useSiteContent();
  const published = getPublishedCollections(allCollections);
  const collectionLabel = published[0]?.id === collection.id ? content.featured.label : (content.featured.otherLabel || "Kolekce 2026");
  const activeModel = modelSlug ? collection.models.find((item) => item.slug === modelSlug) : undefined;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-black">
      <div className="min-h-full px-5 sm:px-10 lg:px-20 py-10 lg:py-16">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-12 lg:gap-16">
          <div className="flex flex-col gap-6">
            <a
              href="#kolekce"
              className="self-start font-['Manrope:SemiBold'] font-semibold text-[#c3a06b] text-[12px] tracking-[1.5px] uppercase hover:text-[#e6d4ae] transition-colors"
            >
              ← Zpět na kolekce
            </a>
            <div className="flex flex-col gap-4 max-w-[760px]">
              <div className="flex items-center gap-3 text-[#f50067]">
                <span aria-hidden className="h-px w-8 shrink-0 bg-current" />
                <p className="font-['Manrope:Bold'] font-bold text-[12px] sm:text-[13px] tracking-[1.5px] sm:tracking-[2px] uppercase">
                  {collectionLabel}
                </p>
              </div>
              <h1 className="font-['Cormorant_Garamond:Regular'] font-normal leading-[1.1] text-[#e6d4ae] text-4xl lg:text-[64px]">
                {collection.name}
              </h1>
              {collection.intro ? (
                <p className="font-['Manrope:Regular'] font-normal leading-[1.7] text-[#e6d4ae] text-[16px] sm:text-[18px] opacity-80">
                  {collection.intro}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-10 lg:gap-14">
            {collection.models.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => setCollectionHash(collection.slug, model.slug)}
                className="group relative w-full text-left"
              >
                <div className="relative overflow-hidden border border-[#c3a06b] bg-black">
                  <img
                    alt={model.name}
                    src={model.coverImage}
                    className="block w-full max-h-[82vh] object-contain mx-auto transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent px-5 sm:px-8 py-6 sm:py-8">
                    <p className="font-['Cormorant_Garamond:Regular'] text-[#e6d4ae] text-2xl sm:text-4xl">
                      {model.name}
                    </p>
                    {model.description ? (
                      <p className="mt-2 max-w-[520px] font-['Manrope:Regular'] text-[#e6d4ae] text-[14px] sm:text-[15px] leading-relaxed opacity-80">
                        {model.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeModel ? (
        <ModelGallery
          collection={collection}
          model={activeModel}
          onClose={() => setCollectionHash(collection.slug)}
        />
      ) : null}
    </div>
  );
}

export function ModelGallery({
  collection,
  model,
  onClose,
}: {
  collection: Collection;
  model: FashionModel;
  onClose: () => void;
}) {
  const photos = getModelGallery(model);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const photosLength = photos.length;
  const lightboxSrc = lightboxIndex != null ? photos[lightboxIndex] : null;

  useEffect(() => {
    setLightboxIndex(null);
    setLightboxOpen(false);
  }, [model.id]);

  useEffect(() => {
    if (lightboxIndex == null) {
      setLightboxOpen(false);
      return;
    }
    const timer = window.setTimeout(() => setLightboxOpen(true), 20);
    return () => window.clearTimeout(timer);
  }, [lightboxIndex]);

  useEffect(() => {
    if (lightboxIndex == null || photosLength === 0) return;
    [lightboxIndex - 1, lightboxIndex + 1].forEach((index) => {
      const src = photos[(index + photosLength) % photosLength];
      if (!src) return;
      const preload = new Image();
      preload.src = src;
    });
  }, [lightboxIndex, photos, photosLength]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function openLightbox(photoIndex: number) {
    setLightboxIndex(photoIndex);
  }

  function closeLightbox() {
    setLightboxOpen(false);
  }

  function stepLightbox(delta: number) {
    if (photosLength === 0) return;
    setLightboxIndex((current) => {
      if (current == null) return current;
      return (current + delta + photosLength) % photosLength;
    });
  }

  function goToSibling(direction: -1 | 1) {
    const sibling = getSiblingModel(collection, model.slug, direction);
    if (sibling) setCollectionHash(collection.slug, sibling.slug);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (lightboxIndex != null) {
          closeLightbox();
          return;
        }
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        if (lightboxIndex != null) stepLightbox(1);
        else goToSibling(1);
      }
      if (event.key === "ArrowLeft") {
        if (lightboxIndex != null) stepLightbox(-1);
        else goToSibling(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [collection, lightboxIndex, model.slug, onClose, photosLength]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col" role="dialog" aria-modal="true" aria-label={model.name}>
      <header
        className="mik-site-header border-b border-[#c3a06b] relative z-20 shrink-0 isolate"
        style={{ ...goldSurface, minHeight: 76 }}
      >
        <div className="max-w-[1440px] mx-auto h-full px-5 sm:px-10 lg:px-20 flex items-center justify-between gap-3">
          <a href="#uvod" className="relative z-[1] h-11 w-[128px] sm:h-12 sm:w-[150px] shrink-0 overflow-visible" aria-label="MiK — úvodní stránka">
            <div
              className="mik-brand-mark pointer-events-none absolute left-1/2 top-1/2 h-[92px] w-[168px] sm:h-[100px] sm:w-[182px] -translate-x-1/2 -translate-y-1/2 bg-[#f50067]"
              style={{
                WebkitMaskImage: `url(${mikLogoMask})`,
                maskImage: `url(${mikLogoMask})`,
              }}
            />
          </a>
          <button
            type="button"
            className="relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center"
            aria-label={lightboxSrc ? "Zavřít fotografii" : "Zavřít náhled modelu"}
            onClick={() => {
              if (lightboxSrc) {
                closeLightbox();
                return;
              }
              onClose();
            }}
          >
            <span className="absolute block h-[1.5px] w-5 bg-[#7a4e38] rotate-45" />
            <span className="absolute block h-[1.5px] w-5 bg-[#7a4e38] -rotate-45" />
          </button>
        </div>
      </header>

      <div className="relative flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="px-3 sm:px-6 lg:px-10 py-6 lg:py-10">
          <div className="mx-auto mb-6 max-w-[1440px] px-2 sm:px-0">
            <p className="font-['Manrope:Bold'] font-bold text-[#c3a06b] text-[11px] tracking-[2px] uppercase">
              {collection.name}
            </p>
            <h2 className="font-['Cormorant_Garamond:Regular'] text-[#e6d4ae] text-2xl sm:text-3xl">
              {model.name}
            </h2>
          </div>
          {collection.id === SOFT_COLLECTION_ID ? (
            <ThreeAcross
              length={photosLength}
              render={(photoIndex) => {
                const src = photos[photoIndex];
                return (
                  <button
                    type="button"
                    className="group relative block aspect-[9/16] w-full overflow-hidden border border-[#c3a06b] bg-black cursor-pointer"
                    onClick={() => openLightbox(photoIndex)}
                    aria-label={`Zvětšit fotografii ${photoIndex + 1} z ${photosLength}`}
                  >
                    {src ? (
                      <img
                        alt={`${model.name} — fotografie ${photoIndex + 1} z ${photosLength}`}
                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                        src={src}
                      />
                    ) : null}
                  </button>
                );
              }}
            />
          ) : (
          <div className="mx-auto flex w-full max-w-[1440px] flex-wrap justify-center gap-1 sm:gap-2">
            {photos.map((src, photoIndex) => (
              <button
                key={`${src}-${photoIndex}`}
                type="button"
                className="group relative aspect-[9/16] w-[calc((100%-0.25rem)/2)] sm:w-[calc((100%-1rem)/3)] lg:w-[calc((100%-1.5rem)/4)] shrink-0 overflow-hidden border border-[#c3a06b] bg-black cursor-pointer"
                onClick={() => openLightbox(photoIndex)}
                aria-label={`Zvětšit fotografii ${photoIndex + 1} z ${photosLength}`}
              >
                {src ? (
                  <img
                    alt={`${model.name} — fotografie ${photoIndex + 1} z ${photosLength}`}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    src={src}
                  />
                ) : null}
              </button>
            ))}
          </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-10 py-4 border-t border-[#c3a06b]/40 shrink-0">
        <p className="font-['Manrope:Regular'] text-[#e6d4ae] text-[13px] sm:text-[14px] leading-relaxed opacity-80 max-w-[640px]">
          {model.description}
        </p>
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => goToSibling(-1)}
            className="font-['Manrope:SemiBold'] text-[#c3a06b] text-[11px] tracking-[1.5px] uppercase hover:text-[#e6d4ae] transition-colors"
          >
            ← Předchozí model
          </button>
          <span className="font-['Manrope:Regular'] text-[#e6d4ae]/50 text-[12px]">
            {collection.models.findIndex((item) => item.id === model.id) + 1} / {collection.models.length}
          </span>
          <button
            type="button"
            onClick={() => goToSibling(1)}
            className="font-['Manrope:SemiBold'] text-[#c3a06b] text-[11px] tracking-[1.5px] uppercase hover:text-[#e6d4ae] transition-colors"
          >
            Další model →
          </button>
        </div>
      </div>

      {lightboxSrc ? (
        <div
          className={`mik-lightbox absolute inset-0 z-10 bg-black ${lightboxOpen ? "is-open" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${model.name} — zvětšená fotografie`}
          onClick={closeLightbox}
          onTransitionEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            if (!lightboxOpen) setLightboxIndex(null);
          }}
          onTouchStart={(event) => {
            touchStartX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStartX.current;
            const end = event.changedTouches[0]?.clientX;
            touchStartX.current = null;
            if (start == null || end == null) return;
            const delta = end - start;
            if (delta > 56) stepLightbox(-1);
            if (delta < -56) stepLightbox(1);
          }}
        >
          <p className="pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2 font-['Manrope:Regular'] text-[#e6d4ae] text-[13px] tracking-[1.5px] uppercase">
            {(lightboxIndex ?? 0) + 1} / {photosLength}
          </p>
          {photosLength > 1 ? (
            <button
              type="button"
              aria-label="Předchozí fotografie"
              onClick={(event) => {
                event.stopPropagation();
                stepLightbox(-1);
              }}
              className="absolute left-2 sm:left-4 top-1/2 z-10 -translate-y-1/2 flex h-14 w-12 items-center justify-center text-[#c3a06b] hover:text-[#e6d4ae] transition-colors"
            >
              <svg viewBox="0 0 24 48" className="h-10 w-5" fill="none" aria-hidden="true">
                <path d="M18 4 L6 24 L18 44" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
          <img
            key={lightboxSrc}
            alt={`${model.name} — fotografie ${(lightboxIndex ?? 0) + 1} z ${photosLength}`}
            className="mik-lightbox-photo absolute inset-0 h-full w-full object-contain"
            src={lightboxSrc}
            onClick={(event) => event.stopPropagation()}
          />
          {photosLength > 1 ? (
            <button
              type="button"
              aria-label="Další fotografie"
              onClick={(event) => {
                event.stopPropagation();
                stepLightbox(1);
              }}
              className="absolute right-2 sm:right-4 top-1/2 z-10 -translate-y-1/2 flex h-14 w-12 items-center justify-center text-[#c3a06b] hover:text-[#e6d4ae] transition-colors"
            >
              <svg viewBox="0 0 24 48" className="h-10 w-5" fill="none" aria-hidden="true">
                <path d="M6 4 L18 24 L6 44" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
      </div>
    </div>
  );
}
