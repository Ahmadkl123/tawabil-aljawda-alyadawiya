import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

// Accept only the seeded asset paths. No caller-supplied file or remote URL.
export async function transferPhoto(draft, bucket, query, download = fetch) {
  if (
    !/^photo-(0[2-9]|1[0-79]|20)$/.test(draft.id) ||
    draft.image !== "/images/official/" + draft.id.slice(-2) + ".webp"
  )
    throw Error("Invalid asset");
  const bytes = await readFile(process.cwd() + "/public" + draft.image);
  const digest = createHash("sha256").update(bytes).digest("hex");
  const key = "official/" + draft.id + "-" + digest + ".webp";
  const url = bucket.getPublicUrl(key).data.publicUrl;
  if (draft.storage_url && draft.storage_url !== url)
    throw Error("Unexpected association");
  if (!draft.storage_url) {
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
  if (!response.ok || !bytes.equals(Buffer.from(await response.arrayBuffer())))
    throw Error("Verification failed");
  if (!draft.storage_url) {
    await query(
      `with linked as (
        update product_drafts set storage_url=$1 where id=$2 and image=$3 and storage_url is null returning id
      )
      update product_images set url=$1 where product in (select id from linked) and url=$3`,
      [url, draft.id, draft.image],
    );
  }
  const [row] = await query(
    "select storage_url from product_drafts where id=$1",
    [draft.id],
  );
  if (row?.storage_url !== url) throw Error("Link failed");
}
