import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { once } from "node:events";
import { demoEntry } from "../demo/entry.mjs";
test("local entry preserves the checkout URL and never forwards a stale submission", async (t) => {
  const server = demoEntry().listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  for (const path of [
    "/fr/produits",
    "/ar/commande?achat=photo-02-100&quantite=1",
    "//example.test/",
  ]) {
    const res = await fetch(base + path, { redirect: "manual" });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "http://127.0.0.1:3001" + path);
  }
  const post = await fetch(base + "/fr/commande", {
    method: "POST",
    redirect: "manual",
  });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("location"), null);
});
import { transferPhoto } from "../lib/official-upload.mjs";
async function database(t, fixture) {
  const db = new PGlite();
  t.after(() => db.close());
  for (const file of [
    "demo/bootstrap.sql",
    ...(await readdir("supabase/migrations"))
      .filter((name) => name.endsWith(".sql"))
      .sort()
      .map((name) => "supabase/migrations/" + name),
    fixture,
  ])
    await db.exec(await readFile(file, "utf8"));
  await db.exec("set role jawda_backend");
  return db;
}
test("demo maps each original record once and preserves all available images", async (t) => {
  const db = await database(t, "demo/fixtures.sql");
  const { rows } =
    await db.query(`select d.catalog_no,p.id,p.active,p.name,p.category,v.id as variant,v.price,v.grams,v.stock,i.url,d.image
    from products p join product_drafts d using(id) join product_variants v on v.product=p.id
    left join product_images i on i.product=p.id and i.position=0 where d.catalog_no<=20 order by d.catalog_no`);
  assert.equal(rows.length, 20);
  assert.equal(new Set(rows.map((r) => r.id)).size, 20);
  assert.equal(new Set(rows.map((r) => r.variant)).size, 20);
  assert.equal((await db.query("select * from products")).rows.length, 90);
  assert.equal(rows.filter((r) => r.url).length, 20);
  const extras = (await db.query(`select d.catalog_no,v.price from product_drafts d
    join product_images i on i.product=d.id and i.url=d.image and i.position=0
    join product_variants v on v.product=d.id join products p on p.id=d.id
    where d.catalog_no>20 and v.stock=100 and v.grams=1 and p.name->>'unit'='unit' and p.active`)).rows;
  assert.equal(new Set(extras.map((r) => r.catalog_no)).size,70);
  assert.ok(extras.every((r) => r.price >= 1000 && r.price < 5000));
  assert.deepEqual(
    rows.map((r) => r.price),
    [
      1500, 2500, 1500, 1500, 1200, 2000, 2500, 3000, 2500, 4500, 2500, 2000,
      2500, 1200, 1500, 1500, 1500, 1800, 2000, 1800,
    ],
  );
  assert.deepEqual(
    rows.map((r) => r.grams),
    [
      100, 100, 100, 100, 100, 100, 250, 250, 250, 250, 50, 1, 500, 100, 100,
      500, 100, 500, 500, 500,
    ],
  );
  rows.forEach((r, i) => {
    assert.equal(r.catalog_no, i + 1);
    assert.equal(r.variant, r.id + "-" + r.grams);
    assert.equal(r.active, true);
    assert.equal(r.url, i===9 ? rows[6].image : r.image);
    assert.equal(r.stock, 100);
    assert.equal(
      r.name.unit,
      i >= 6 && i <= 9 ? "ml" : i === 11 ? "unit" : "g",
    );
    assert.equal(r.name.pack, i === 9 ? 2 : 1);
  });
});

test("all demo shipping rates, threshold after discount, and cancellation", async (t) => {
  const db = await database(t, "demo/fixtures.sql");
  const rates = {
    casablanca: 2500,
    rabat: 3000,
    sale: 3000,
    fes: 3500,
    taza: 3500,
    meknes: 3500,
    tanger: 4000,
    marrakech: 4000,
    agadir: 4500,
    oujda: 4500,
    other: 4000,
  };
  assert.equal(
    (await db.query("select * from delivery_zones")).rows.length,
    11,
  );
  async function buy(city, qty, total, code = "") {
    const {
      rows: [{ ref }],
    } = await db.query("select checkout($1,null,$2,$3,$4,$5) ref", [
      crypto.randomUUID(),
      JSON.stringify({ city, phone: "preview", name: "Preview" }),
      JSON.stringify([{ id: "photo-03-100", qty }]),
      code,
      total,
    ]);
    const {
      rows: [order],
    } = await db.query("select fee,total,payment from orders where id=$1", [
      ref,
    ]);
    assert.equal(order.total, total);
    assert.equal(order.payment, "cod");
    await db.query("select update_status($1,'cancelled')", [ref]);
    return order.fee;
  }
  for (const [city, fee] of Object.entries(rates))
    assert.equal(await buy(city, 1, 2500 + fee), fee);
  assert.equal(await buy("taza", 20, 50000), 0);
  assert.equal(await buy("taza", 20, 48500, "DEMO10"), 3500);
  assert.equal(
    (
      await db.query(
        "select stock from product_variants where id='photo-03-100'",
      )
    ).rows[0].stock,
    100,
  );
});

test("deactivated cities are unbuyable and returned orders restock once with manual tracking", async (t) => {
  const db = await database(t, "tests/regression.sql");
  const one = async (sql, args) => (await db.query(sql, args)).rows[0];
  const stock = async () =>
    (await one("select stock from product_variants where id='cumin-100'"))
      .stock;
  const buy = (city, total, id = crypto.randomUUID()) =>
    one(
      `select checkout($1,null,$2,$3,'',$4) as ref`,
      [
        id,
        JSON.stringify({ city, phone: "0600000000", name: "Tracking test" }),
        JSON.stringify([{ id: "cumin-100", qty: 1 }]),
        total,
      ],
    );
  // A deactivated city disappears from selling even though its zone row stays.
  await db.exec("update delivery_zones set active=false where id='rabat'");
  await assert.rejects(buy("rabat", 3500), /no rows/);
  await db.exec("update delivery_zones set active=true where id='rabat'");
  const order = await buy("rabat", 3500);
  assert.equal(await stock(), 99);
  // Staff type the carrier reference manually; empty input clears it.
  await db.query("select set_tracking($1,$2)", [order.ref, "OZ-12345/6"]);
  assert.equal(
    (await one("select tracking,status from orders where id=$1", [
      order.ref,
    ])).tracking,
    "OZ-12345/6",
  );
  await assert.rejects(
    db.query("select set_tracking($1,$2)", [order.ref, "bad value!"]),
    /invalid tracking/,
  );
  await db.query("select set_tracking($1,$2)", [order.ref, ""]);
  assert.equal(
    (await one("select tracking from orders where id=$1", [order.ref]))
      .tracking,
    "",
  );
  await db.query("select set_tracking($1,$2)", [order.ref, "OZ-7"]);
  // A returned parcel closes the order and restores inventory exactly once.
  await db.query("select update_status($1,'sent')", [order.ref]);
  await db.query("select update_status($1,'returned')", [order.ref]);
  await db.query("select update_status($1,'returned')", [order.ref]);
  await assert.rejects(
    db.query("select update_status($1,'delivered')", [order.ref]),
    /closed/,
  );
  assert.equal(await stock(), 100);
  assert.equal(
    (await one("select status,tracking from orders where id=$1", [
      order.ref,
    ])).status,
    "returned",
  );
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(
      one("select set_tracking($1,'no')", [order.ref]),
      /permission denied/,
    );
    await db.exec("reset role");
  }
});

test("the shop upload policy admits staff only and respects profile isolation", async (t) => {
  const db = await database(t, "demo/fixtures.sql");
  // Model Supabase's authenticated role and request identity only in PGlite.
  // Exercise the existing policy from the store migration without changing it.
  const staff = "00000000-0000-4000-8000-000000000001";
  const customer = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
    reset role;
    insert into auth.users values ('${customer}');
    insert into profiles(id) values ('${customer}');
    create or replace function auth.uid() returns uuid language sql as $$
      select current_setting('test.actor', true)::uuid
    $$;
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to authenticated;
    grant insert on storage.objects to authenticated;
    set role anon;
  `);
  const upload = (bucket) =>
    db.query("insert into storage.objects(bucket_id) values ($1)", [bucket]);
  await assert.rejects(upload("shop"), /permission denied/);
  for (const actor of [customer, staff]) {
    await db.exec(`set role authenticated; set test.actor = '${actor}'`);
    assert.deepEqual((await db.query("select id from profiles")).rows, [
      { id: actor },
    ]);
    await assert.rejects(upload("other"), /row-level security/);
    if (actor === customer) {
      await assert.rejects(upload("shop"), /row-level security/);
    } else {
      assert.equal((await upload("shop")).affectedRows, 1);
    }
  }
});

test("official imports verify promoted galleries and safely recover stale local links", async (t) => {
  const db = await database(t, "demo/fixtures.sql");
  const run = async (sql, args) => (await db.query(sql, args)).rows;
  const draft = async () =>
    (await run("select * from product_drafts where id='photo-02'"))[0];
  const gallery = async () =>
    (
      await run(
        "select url from product_images where product='photo-02' order by position",
      )
    ).map((r) => r.url);
  const original = await draft();
  const bytes = await readFile("public" + original.image);
  let uploads = 0;
  const bucket = {
    getPublicUrl: (key) => ({
      data: {
        publicUrl: "https://example.test/storage/v1/object/public/shop/" + key,
      },
    }),
    upload: async () => {
      uploads++;
      return { error: null };
    },
  };
  const transfer = (row) =>
    transferPhoto(row, bucket, run, async () => new Response(bytes));
  await run("update product_images set url='other.webp' where product=$1", [
    original.id,
  ]);
  await assert.rejects(transfer(original), /association/i);
  assert.equal((await draft()).storage_url, null);
  assert.deepEqual(await gallery(), ["other.webp"]);
  assert.equal(uploads, 0);
  await run("insert into product_images values ($1,$2,1)", [
    original.id,
    original.image,
  ]);
  await assert.rejects(transfer({ ...original, sources: [3] }), /association/i);
  await assert.rejects(
    transfer({ ...original, catalog_no: 2 }),
    /association/i,
  );
  await transfer(original);
  const linked = await draft();
  assert.ok(linked.storage_url.includes("/official/photo-02-"));
  assert.deepEqual(await gallery(), ["other.webp", linked.storage_url]);
  // An editor opened before the import can save the old local path again.
  await run(
    "update product_images set url=$1 where product=$2 and position=1",
    [original.image, original.id],
  );
  await transfer(linked);
  assert.deepEqual(await gallery(), ["other.webp", linked.storage_url]);
  await run("insert into product_images values ($1,$2,2)", [
    original.id,
    original.image,
  ]);
  await assert.rejects(transfer(linked), /association/i);
  assert.deepEqual(await gallery(), [
    "other.webp",
    linked.storage_url,
    original.image,
  ]);
  await run("delete from product_images where product=$1", [original.id]);
  await assert.rejects(transfer(linked), /association/i);
  assert.deepEqual(await gallery(), []);
  assert.equal(uploads, 1);
  // The gallery can change during the round trip to Storage.
  const [second] = await run(
    "select * from product_drafts where id='photo-03'",
  );
  await assert.rejects(
    transferPhoto(second, bucket, run, async () => {
      await run(
        "update product_images set url='replacement.webp' where product=$1",
        [second.id],
      );
      return new Response(await readFile("public" + second.image));
    }),
    /association/i,
  );
  const [changed] = await run(
    "select d.storage_url, i.url from product_drafts d join product_images i on i.product=d.id where d.id=$1",
    [second.id],
  );
  assert.deepEqual(changed, { storage_url: null, url: "replacement.webp" });
});

test("profile transactions validate zones and isolate address ownership and defaults", async (t) => {
  const db = await database(t, "demo/fixtures.sql");
  const owner = "00000000-0000-4000-8000-000000000001";
  const other = "00000000-0000-4000-8000-000000000002";
  await db.exec(`reset role; insert into auth.users values ('${other}');
    insert into profiles(id) values ('${other}'); set role jawda_backend;`);
  const data = {
    name: "Test",
    phone: "0600000000",
    city: "rabat",
    address: "Address A",
    postalCode: "12345",
    notes: "Test notes",
  };
  const save = (action, id = null, value = data, actor = owner) =>
    db.query("select save_customer_details($1,$2,$3,$4)", [
      actor,
      action,
      id,
      JSON.stringify(value),
    ]);
  const read = async () =>
    (
      await db.query(
        "select * from addresses where owner=$1 order by is_default desc",
        [owner],
      )
    ).rows;
  await save("profile");
  const [a] = await read();
  assert.equal(a.is_default, true);
  assert.equal(a.postal_code, "12345");
  assert.equal(a.instructions, data.notes);
  await save("address", null, { ...data, address: "Address B" });
  const [, b] = await read();
  for (const action of ["default", "delete", "profile", "address"])
    await assert.rejects(save(action, a.id, data, other));
  await assert.rejects(
    save("profile", a.id, { ...data, city: "invalid", name: "Changed" }),
  );
  assert.equal(
    (await db.query("select name from profiles where id=$1", [owner])).rows[0]
      .name,
    "Test",
  );
  await save("default", b.id);
  assert.equal((await read())[0].id, b.id);
  await save("delete", b.id);
  assert.deepEqual(await read(), [a]);
  await save("address", a.id, { ...data, city: "fes" });
  assert.equal((await read())[0].city, "fes");
  await db.exec("delete from delivery_zones");
  await save("profile", null, { name: data.name, phone: data.phone });
  await assert.rejects(save("address"));
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(read(), /permission denied/);
    await assert.rejects(save("delete", a.id), /permission denied/);
  }
});

test("Checkout and access boundaries", async (t) => {
  const db = await database(t, "tests/regression.sql");
  const one = async (sql, args) => (await db.query(sql, args)).rows[0];
  const drafts = (
    await db.query(
      "select * from product_drafts where image is not null order by id",
    )
  ).rows;
  assert.equal(drafts.length, 89);
  assert.deepEqual(
    drafts.flatMap((d) => d.sources).sort((a,b)=>a-b),
    Array.from({ length: 93 }, (_, i) => i + 1).filter(n=>![2,36,56,63].includes(n)),
  );
  assert.deepEqual(
    drafts.filter((d) => d.requires_confirmation && d.catalog_no<=20).map((d) => d.catalog_no),
    [1, 2, 3, 4, 5, 6, 12, 14, 15, 17],
  );
  assert.deepEqual(
    (
      await db.query(
        "select catalog_no from product_drafts where image is null order by catalog_no",
      )
    ).rows.map((d) => d.catalog_no),
    [10],
  );
  assert.equal(
    (
      await one(
        "select count(*)::int n from product_drafts where requires_confirmation and catalog_no=10",
      )
    ).n,
    1,
  );
  for (const d of drafts) {
    assert.ok(d.search_text.includes(d.name.ar));
    assert.ok(d.seo.fr.includes(d.name.fr));
  }
  assert.deepEqual(
    drafts.filter((d) => d.grams).map((d) => d.grams),
    [500],
  );
  for (const draft of drafts) {
    assert.match(draft.image, /^\/images\/products\/[a-z0-9-]+\.webp$/);
    assert.equal(
      (await readFile("public" + draft.image)).toString("ascii", 8, 12),
      "WEBP",
    );
    assert.equal(
      await one("select * from product_variants where product=$1", [draft.id]),
      undefined,
    );
  }
  await assert.rejects(
    one("update product_drafts set grams=1"),
    /permission denied/,
  );
  // Exercise every source against isolated Storage and the real migration.
  const objects = new Map();
  const bucket = {
    getPublicUrl: (key) => ({
      data: {
        publicUrl: "https://example.test/storage/v1/object/public/shop/" + key,
      },
    }),
    upload: async (key, bytes, options) => {
      assert.equal(options.upsert, false);
      if (objects.has(key)) return { error: { statusCode: "409" } };
      objects.set(key, bytes);
      return { error: null };
    },
  };
  const download = async (url) =>
    new Response(objects.get(url.split("/shop/")[1]));
  const run = async (sql, args) => (await db.query(sql, args)).rows;
  await assert.rejects(
    transferPhoto(
      { ...drafts[0], image: "/.env.local" },
      bucket,
      run,
      download,
    ),
    /Invalid asset/,
  );
  await assert.rejects(
    transferPhoto(
      drafts[0],
      { ...bucket, upload: async () => ({ error: { statusCode: "403" } }) },
      run,
      download,
    ),
    /Upload failed/,
  );
  await assert.rejects(
    transferPhoto(
      drafts[0],
      bucket,
      run,
      async () => new Response("wrong file"),
    ),
    /association/i,
  );
  assert.equal(
    (await one("select count(storage_url)::int n from product_drafts")).n,
    0,
  );
  for (const d of drafts) await transferPhoto(d, bucket, run, download);
  assert.equal(objects.size, 89);
  const linked = await run(
    "select * from product_drafts where image is not null order by id",
    [],
  );
  assert.equal(linked.filter((d) => d.storage_url.includes(d.id)).length, 89);
  await transferPhoto(
    linked[0],
    { ...bucket, upload: async () => assert.fail("Unexpected re-upload") },
    run,
    download,
  );
  await assert.rejects(
    one("update profiles set is_admin=true"),
    /permission denied/,
  );
  await assert.rejects(
    one("update orders set subtotal=1"),
    /permission denied/,
  );
  await assert.rejects(one("delete from orders"), /permission denied/);
  await one(
    "insert into newsletter(email) values('example@example.test') on conflict do nothing",
  );
  assert.equal(
    (
      await one(
        "select count(*)::int n from pg_indexes where schemaname='public' and indexname in ('banners_by_category','reviews_by_product','wishlists_by_product')",
      )
    ).n,
    3,
  );
  const sample = {
    id: "example",
    category: "epices",
    name: { fr: "Test", ar: "تجربة" },
    description: {},
    active: false,
    featured: false,
    details: {},
    images: ["spices:1"],
    variants: [{ grams: 50, price: 100, stock: 4 }],
  };
  const write = (list, prev = null) =>
    one("select write_products($1,$2)", [
      JSON.stringify(list),
      prev && JSON.stringify(prev),
    ]);
  await write([sample]);
  await assert.rejects(
    write([{ ...sample, id: "other" }, sample]),
    /duplicate/,
  );
  assert.equal(await one("select * from products where id='other'"), undefined);
  await assert.rejects(write([sample], { "example-50": 5 }), /changed/);
  await write([sample], { "example-50": 4 });
  const stock = async () =>
    (await one("select stock from product_variants where id='paprika-100'"))
      .stock;
  const buy = (qty, total, coupon = "", id = crypto.randomUUID()) =>
    one(
      `select checkout($1,null,'{"phone":"test","city":"rabat","name":"test"}',$2,$3,$4) as ref`,
      [id, JSON.stringify([{ id: "paprika-100", qty }]), coupon, total],
    );
  await assert.rejects(buy(2, 1), /price/);
  await assert.rejects(buy(1, 3600, "TEST"), /coupon/);
  await assert.rejects(buy(13, 22800), /stock/);
  assert.equal(await stock(), 12);
  const key = crypto.randomUUID();
  const sampleBuy = (qty, total, code = "") =>
    one(
      `select checkout($1,null,'{"phone":"preview","city":"casablanca","name":"Preview"}',$2,$3,$4) as ref`,
      [
        crypto.randomUUID(),
        JSON.stringify([{ id: "cumin-100", qty }]),
        code,
        total,
      ],
    );
  await db.exec("begin");
  await db.exec("savepoint before_checkout");
  await assert.rejects(sampleBuy(1, 1500), /price/);
  await db.exec("rollback to before_checkout");
  const sampleOrder = await sampleBuy(1, 4000);
  assert.deepEqual(
    await one(
      "select subtotal,fee,discount,total,payment,status from orders where id=$1",
      [sampleOrder.ref],
    ),
    {
      subtotal: 1500,
      fee: 2500,
      discount: 0,
      total: 4000,
      payment: "cod",
      status: "pending",
    },
  );
  assert.equal(
    (await one("select stock from product_variants where id='cumin-100'"))
      .stock,
    99,
  );
  const discounted = await sampleBuy(2, 5200, "DEMO10");
  assert.equal(
    (await one("select discount from orders where id=$1", [discounted.ref]))
      .discount,
    300,
  );
  const free = await sampleBuy(20, 30000);
  assert.equal(
    (await one("select fee from orders where id=$1", [free.ref])).fee,
    0,
  );
  await db.exec("rollback");
  const { ref } = await buy(2, 4880, "DEMO10", key);
  assert.equal((await buy(2, 4880, "DEMO10", key)).ref, ref);
  assert.equal(await stock(), 10);
  assert.equal((await one("select total from orders")).total, 4880);
  assert.equal((await one("select price from order_items")).price, 1600);
  await assert.rejects(
    one("delete from product_variants where id='paprika-100'"),
    /variant reserved/,
  );
  await assert.rejects(
    one("delete from products where id='paprika'"),
    /variant reserved/,
  );
  // Normal edits replace all rows inside the same transaction.
  await db.exec(`
    begin;
    with retained as (delete from product_variants where id='paprika-100' returning *)
    insert into product_variants select * from retained;
    commit;
  `);
  assert.equal(await stock(), 10);
  await db.query("select update_status($1,'cancelled')", [ref]);
  await db.query("select update_status($1,'cancelled')", [ref]);
  assert.equal(await stock(), 12);
  await assert.rejects(
    db.query("select update_status($1,'confirmed')", [ref]),
    /closed/,
  );
  await db.exec(
    "begin; delete from product_variants where id='paprika-100'; set constraints all immediate; rollback;",
  );
  await db.exec("update settings set free_at=1600");
  await buy(1, 1600);
  assert.equal(await stock(), 11);
  const send = async (email, body, source = null) =>
    (
      await one("select submit_contact('Test',$1,'',$2,'fr',$3) as ok", [
        email,
        body,
        source,
      ])
    ).ok;
  assert.equal(await send("USER@example.test", "Bonjour"), true);
  assert.equal(await send("user@example.test", "Bonjour"), true);
  assert.equal(
    (await one("select count(*)::int as n from contact_messages")).n,
    1,
  );
  assert.equal(await send("user@example.test", "Deux"), true);
  assert.equal(await send("user@example.test", "Trois"), true);
  assert.equal(await send("USER@example.test", "Quatre"), false);
  for (let i = 0; i < 11; i++) {
    assert.equal(
      await send(i + "@example.test", "Message", "a".repeat(64)),
      i < 10,
    );
  }
  await assert.rejects(
    one("delete from contact_messages"),
    /permission denied/,
  );
  await db.exec("reset role");
  await db.exec(
    "update contact_messages set created_at=now()-interval '16 minutes'",
  );
  assert.equal(
    await send("user@example.test", "Après expiration", "a".repeat(64)),
    true,
  );
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(
      one("select * from product_drafts"),
      /permission denied/,
    );
    await assert.rejects(one("select * from orders"), /permission denied/);
    await assert.rejects(
      one("select email from newsletter"),
      /permission denied/,
    );
    await assert.rejects(
      one("select * from contact_messages"),
      /permission denied/,
    );
    await assert.rejects(
      send("blocked@example.test", "Bonjour"),
      /permission denied/,
    );
    await assert.rejects(
      one("update profiles set is_admin=true"),
      /permission denied/,
    );
    await assert.rejects(buy(1, 1600), /permission denied/);
    await db.exec("reset role");
  }
});
