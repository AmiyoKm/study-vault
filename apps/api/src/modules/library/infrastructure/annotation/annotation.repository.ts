import { and, desc, eq, type SQL, sql } from "drizzle-orm";

import { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import type {
  IAnnotation,
  IAnnotationPageRequest,
  IAnnotationRepository,
} from "#api/modules/library/domain/annotation/annotation.interfaces";
import { annotations } from "#api/modules/library/infrastructure/annotation/annotation.schema";
import { annotationsSearch } from "#api/modules/library/infrastructure/annotation/annotation.table";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

const annotationColumns = {
  id: annotations.id,
  itemSlug: items.slug,
  itemTitle: items.title,
  itemTopic: items.topic,
  videoName: videos.fileName,
  videoPosition: videos.position,
  kind: annotations.kind,
  anchor: annotations.anchor,
  timestampSeconds: annotations.timestampSeconds,
  quote: annotations.quote,
  note: annotations.note,
  createdAt: annotations.createdAt,
  updatedAt: annotations.updatedAt,
};

function whereMatching({ itemSlug, kind, expression }: IAnnotationPageRequest): SQL | undefined {
  const conditions: SQL[] = [];
  if (itemSlug !== undefined) {
    conditions.push(eq(items.slug, itemSlug));
  }
  if (kind !== undefined) {
    conditions.push(eq(annotations.kind, kind));
  }
  if (expression) {
    conditions.push(
      sql`${annotations.id} in (select annotation_id from annotations_search where annotations_search match ${expression})`,
    );
  }
  return and(...conditions);
}

function selectAnnotations() {
  return db
    .select(annotationColumns)
    .from(annotations)
    .innerJoin(items, eq(items.id, annotations.itemId))
    .leftJoin(videos, eq(videos.id, annotations.videoId));
}

async function findById(id: number): Promise<IAnnotation | null> {
  const [row] = await selectAnnotations().where(eq(annotations.id, id)).limit(1);
  return row ?? null;
}

async function resolveTarget(itemSlug: string, kind: EAnnotationKind, videoName: string | null) {
  const [item] = await db
    .select({ id: items.id })
    .from(items)
    .where(eq(items.slug, itemSlug))
    .limit(1);
  if (!item) {
    return { status: "item-not-found" as const };
  }
  if (kind !== EAnnotationKind.BOOKMARK || videoName === null) {
    return { status: "ok" as const, itemId: item.id, videoId: null };
  }
  const [video] = await db
    .select({ id: videos.id })
    .from(videos)
    .where(and(eq(videos.fileName, videoName), eq(videos.itemId, item.id)))
    .limit(1);
  if (!video) {
    return { status: "video-not-found" as const };
  }
  return { status: "ok" as const, itemId: item.id, videoId: video.id };
}

export const annotationRepository: IAnnotationRepository = {
  findPage: async (request) => {
    const { page, pageSize } = request;
    const matching = whereMatching(request);
    const [rows, [totals]] = await db.batch([
      selectAnnotations()
        .where(matching)
        .orderBy(desc(annotations.createdAt), desc(annotations.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db
        .select({ total: sql<number>`count(*)` })
        .from(annotations)
        .innerJoin(items, eq(items.id, annotations.itemId))
        .where(matching),
    ]);
    return { annotations: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  create: async (itemSlug, input) => {
    const target = await resolveTarget(itemSlug, input.kind, input.videoName);
    if (target.status !== "ok") {
      return target;
    }
    const [inserted] = await db.batch([
      db
        .insert(annotations)
        .values({
          itemId: target.itemId,
          videoId: target.videoId,
          kind: input.kind,
          anchor: input.anchor,
          timestampSeconds: input.timestampSeconds,
          quote: input.quote,
          note: input.note,
        })
        .returning({ id: annotations.id }),
      db.insert(annotationsSearch).values({
        rowid: sql`last_insert_rowid()`,
        annotationId: sql`last_insert_rowid()`,
        itemId: target.itemId,
        quote: input.quote,
        note: input.note,
      }),
    ]);
    const [createdRow] = inserted;
    if (!createdRow) {
      return { status: "item-not-found" };
    }
    const annotation = await findById(createdRow.id);
    if (!annotation) {
      return { status: "item-not-found" };
    }
    return { status: "created", annotation };
  },
  update: async (id, { note }) => {
    const [updatedRows] = await db.batch([
      db
        .update(annotations)
        .set({ note, updatedAt: sql`(unixepoch())` })
        .where(eq(annotations.id, id))
        .returning({ id: annotations.id }),
      db.update(annotationsSearch).set({ note }).where(eq(annotationsSearch.rowid, id)),
    ]);
    if (updatedRows.length === 0) {
      return null;
    }
    return findById(id);
  },
  remove: async (id) => {
    const [, deleted] = await db.batch([
      db.delete(annotationsSearch).where(eq(annotationsSearch.rowid, id)),
      db.delete(annotations).where(eq(annotations.id, id)).returning({ id: annotations.id }),
    ]);
    return deleted.length > 0;
  },
};
