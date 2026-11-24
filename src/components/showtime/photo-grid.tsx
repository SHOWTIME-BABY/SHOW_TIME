"use client";

import { useState } from "react";
import { MoreHorizontalIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The venue-photos bucket's rules (supabase/migrations/20261121120200_storage.sql).
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

export type GridPhoto = { id: string; src: string };

export type PhotoGridCopy = {
  cover: string;
  add: string;
  /** "{n}" = the photo's position. */
  photoAlt: string;
  remove: string;
  more: string;
  makeCover: string;
  moveEarlier: string;
  moveLater: string;
};

type PhotoGridProps = {
  photos: GridPhoto[];
  /** New order, or the list without a removed photo. */
  onChange: (photos: GridPhoto[], change: { kind: "moved" | "cover" | "removed"; position: number }) => void;
  /** Files picked or dropped. The caller checks type and size, then adds them. */
  onAddFiles: (files: File[]) => void;
  copy: PhotoGridCopy;
};

const fill = (text: string, n: number) => text.replace("{n}", String(n));

// An ordered photo grid; the first photo is the cover (Wonder: Venue Onboarding Photos;
// benchmark: Turo, Airtasker). Drag to reorder with a mouse; every move is also in each photo's
// menu, so it works with a keyboard and a screen reader.
export function PhotoGrid({ photos, onChange, onAddFiles, copy }: PhotoGridProps) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [filesOver, setFilesOver] = useState(false);

  function move(from: number, to: number, kind: "moved" | "cover" = "moved") {
    if (to < 0 || to >= photos.length || from === to) return;
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    onChange(next, { kind, position: to + 1 });
  }

  function remove(index: number) {
    onChange(
      photos.filter((_, i) => i !== index),
      { kind: "removed", position: index + 1 },
    );
  }

  const hasFiles = (event: React.DragEvent) => event.dataTransfer.types.includes("Files");

  return (
    <div
      data-files-over={filesOver}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setFilesOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFilesOver(false);
      }}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setFilesOver(false);
        onAddFiles([...event.dataTransfer.files]);
      }}
      className="grid grid-cols-2 gap-3 rounded-card outline-offset-4 data-[files-over=true]:outline-2 data-[files-over=true]:outline-primary data-[files-over=true]:outline-dashed sm:grid-cols-3"
    >
      <ol className="contents">
        {photos.map((photo, index) => {
          const n = index + 1;
          return (
            <li
              key={photo.id}
              draggable
              onDragStart={(event) => {
                setDragging(index);
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(event) => {
                if (dragging === null) return;
                event.preventDefault();
                setOver(index);
              }}
              onDrop={(event) => {
                if (dragging === null) return;
                event.preventDefault();
                event.stopPropagation();
                move(dragging, index);
                setDragging(null);
                setOver(null);
              }}
              onDragEnd={() => {
                setDragging(null);
                setOver(null);
              }}
              data-cover={index === 0}
              data-dragging={dragging === index}
              data-over={over === index && dragging !== index}
              className="group relative aspect-[4/3] cursor-grab overflow-hidden rounded-card bg-secondary transition data-[cover=true]:col-span-2 sm:data-[cover=true]:row-span-2 sm:data-[cover=true]:aspect-auto data-[dragging=true]:opacity-40 data-[over=true]:ring-2 data-[over=true]:ring-primary"
            >
              {/* Local previews (blob: URLs) and storage URLs alike: next/image can't optimise blob: URLs. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={fill(copy.photoAlt, n)} draggable={false} className="size-full object-cover" />

              {index === 0 && (
                <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-1 text-caption font-title text-primary-foreground">
                  {copy.cover}
                </span>
              )}

              <div className="absolute top-2 right-2 flex gap-xs">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="icon-sm" variant="secondary" aria-label={fill(copy.more, n)}>
                      <MoreHorizontalIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={index === 0} onSelect={() => move(index, 0, "cover")}>
                      {copy.makeCover}
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={index === 0} onSelect={() => move(index, index - 1)}>
                      {copy.moveEarlier}
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={index === photos.length - 1} onSelect={() => move(index, index + 1)}>
                      {copy.moveLater}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onSelect={() => remove(index)}>
                      {fill(copy.remove, n)}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button size="icon-sm" variant="secondary" aria-label={fill(copy.remove, n)} onClick={() => remove(index)}>
                  <XIcon />
                </Button>
              </div>
            </li>
          );
        })}
      </ol>

      <label
        data-empty={photos.length === 0}
        className="flex aspect-[4/3] cursor-pointer items-center justify-center rounded-card border border-dashed text-label text-muted-foreground transition hover:bg-overlay-hover has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 data-[empty=true]:col-span-2 sm:data-[empty=true]:col-span-3 data-[empty=true]:aspect-[3/1]"
      >
        {copy.add}
        <input
          type="file"
          multiple
          accept={PHOTO_TYPES.join(",")}
          className="sr-only"
          onChange={(event) => {
            onAddFiles([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
