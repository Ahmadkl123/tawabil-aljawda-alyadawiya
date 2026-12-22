import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

export class PhotoAssociationError extends Error {
  constructor(message = "Unexpected photo association") {
    super(message);
  }
}

// An unpromoted draft has no gallery. A promoted one must have exactly
// one reference to this photo, alongside any other images chosen by staff.
async function checkAssociation(query, draft, url, verified) {
  const [row] = await query(
    `select d.storage_url, p.id is not null as promoted,
       (select count(*)::int from product_images
        where product=d.id and url in ($2,$3)) as matches,
       exists(select from product_images where product=d.id and url=$3) as remote
     from product_drafts d left join products p on p.id=d.id
     where d.id=$1 and d.image=$2`,
    [draft.id, draft.image, url],
  );
  if (
    !row ||
    (row.storage_url !== null && row.storage_url !== url) ||
    (verified && row.storage_url !== url) ||
    (row.promoted && (row.matches !== 1 || (verified && !row.remote)))
  )
    throw new PhotoAssociationError();
  return row;
}

// Accept only the seeded asset paths. No caller-supplied file or remote URL.
export async function transferPhoto(draft, bucket, query, download = fetch) {
  if (
    !/^photo-(0[2-9]|1[0-79]|20)$/.test(draft.id) ||
    draft.image !== "/images/official/" + draft.id.slice(-2) + ".webp"
  )
    throw new PhotoAssociationError("Invalid asset");
  const source = Number(draft.id.slice(-2));
  const expectedSources = source === 17 ? [17, 18] : [source];
  if (
    draft.catalog_no !== (source <= 10 ? source - 1 : source) ||
    !Array.isArray(draft.sources) ||
    draft.sources.length !== expectedSources.length ||
    expectedSources.some((n, i) => draft.sources[i] !== n)
  )
    throw new PhotoAssociationError();
  const bytes = await readFile(process.cwd() + "/public" + draft.image);
  const digest = createHash("sha256").update(bytes).digest("hex");
  const key = "official/" + draft.id + "-" + digest + ".webp";
  const url = bucket.getPublicUrl(key).data.publicUrl;
  if (draft.storage_url && draft.storage_url !== url)
    throw new PhotoAssociationError();
  const current = await checkAssociation(query, draft, url, false);
  if (!current.storage_url) {
    const { error } = await bucket.upload(key, bytes, {
      upsert: false,
      contentType: "image/webp",
      cacheControl: "31536000",
    });
    // A previous attempt may have stopped after upload but before verification.
    if (
      error &&
      error.error !== "Duplicate" &&
      Number(error.statusCode) !== 409
    )
      throw Error("Upload failed");
  }
  const response = await download(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("Verification failed");
  if (!bytes.equals(Buffer.from(await response.arrayBuffer())))
    throw new PhotoAssociationError();
  if (!current.storage_url || (current.promoted && !current.remote)) {
    await query(
      `with eligible as (
        select d.id from product_drafts d where d.id=$2 and d.image=$3
          and (d.storage_url is null or d.storage_url=$1)
          and (not exists(select from products where id=d.id)
            or (select count(*) from product_images where product=d.id and url in ($1,$3))=1)
      ), linked as (
        update product_drafts set storage_url=$1
        where id in (select id from eligible) and storage_url is null returning id
      )
      update product_images set url=$1 where url=$3 and product in (
        select id from linked union all
        select id from eligible join product_drafts using(id) where storage_url=$1
      )`,
      [url, draft.id, draft.image],
    );
  }
  await checkAssociation(query, draft, url, true);
}
