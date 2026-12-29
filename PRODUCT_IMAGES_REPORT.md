# Product photo register · 2026-12-29

The owner replaced the numbered photo set. This register numbers the **94 new source files** by filename, independently of the original attachment order and catalog numbers. All 91 accepted images are byte-for-byte WebP copies. The raw directory is local. Only the named copies are needed to run the store.

- 89 individual draft associations are defined in [the manifest](lib/catalog-photos.json) and [the catalog migration](supabase/migrations/20261229152650_catalog_photos.sql). The importer accepts these exact associations only.
- The demo has **90 offers**. Entry 10 uses the separate rose and orange blossom bottles, sources 26 and 52. An alternate barley view and a collection photo account for the other two accepted files.
- The owner confirmed five spices as a group. The mapping to pepper, paprika, ginger, turmeric and cinnamon needs review. Entry 1 shows whole seeds. Confirm all descriptions, particularly entries 12 and 81–90. No sample prices or stock are approved for real sales.
- The hosted database still has the earlier drafts. Apply the reviewed migration before using the staff importer. No hosted upload was performed.

| Source | Original filename | Store file | Catalog association or disposition |
|---|---|---|---|
| 1 | `017cce52-c2e9-4035-b82a-9f79cd57bda4.webp` | [huile-hachich.webp](public/images/products/huile-hachich.webp) | 59 · `photo-59` |
| 2 | `019c17c1-eed4-4a7c-898b-cc058b7879bf.webp` | [assortiment-epices.webp](public/images/products/assortiment-epices.webp) | Spices collection |
| 3 | `066ecabf-5fb3-483b-8b23-40b1638c5c86.webp` | [coriandre-moulue.webp](public/images/products/coriandre-moulue.webp) | 21 · `photo-21` |
| 4 | `0a4bd046-fa80-4855-8ca6-e7c72fa49ad1.webp` | [feves-decortiquees.webp](public/images/products/feves-decortiquees.webp) | 18 · `catalog-18` |
| 5 | `0b0f753e-6722-4ee3-bd05-6811f90fa3d4.webp` | [dattes-noix.webp](public/images/products/dattes-noix.webp) | 66 · `photo-66` |
| 6 | `0c6c43be-f690-43fd-bbaf-90643bebf751.webp` | [epices-poulet-grille.webp](public/images/products/epices-poulet-grille.webp) | 37 · `photo-37` |
| 7 | `112148f2-2399-4b87-b900-49ef1142ff43.webp` | [orge-grille.webp](public/images/products/orge-grille.webp) | 52 · `photo-52` |
| 8 | `11d35434-a6e6-4b15-a4f8-beb190d7e36e.webp` | [paprika-moulu.webp](public/images/products/paprika-moulu.webp) | 3 · `photo-04` · assignment provisional |
| 9 | `127b23b2-ff86-413a-90ea-6dd3c8bcfb33.webp` | [epices-poulet-djaj.webp](public/images/products/epices-poulet-djaj.webp) | 36 · `photo-36` |
| 10 | `1448b772-916f-4647-8f51-4977feeba9e8.webp` | [epices-harira.webp](public/images/products/epices-harira.webp) | 35 · `photo-35` |
| 11 | `17bed714-999b-4377-b655-2ca04bc97fdd.webp` | [sachet-11.webp](public/images/products/sachet-11.webp) | 81 · `photo-81` · identify before sale |
| 12 | `1b99cc8a-4861-4a4c-b5fb-8398f86551b0.webp` | [anis-moulu.webp](public/images/products/anis-moulu.webp) | 28 · `photo-28` |
| 13 | `1bd02d18-23a8-4eca-a84b-69a5cbf3cf66.webp` | [flfl-piment-seche.webp](public/images/products/flfl-piment-seche.webp) | 26 · `photo-26` |
| 14 | `1f22a243-fd21-4ff9-8e39-dadee8afecb5.webp` | [epices-couscous.webp](public/images/products/epices-couscous.webp) | 40 · `photo-40` |
| 15 | `201d0d7c-4145-4b0b-9bdc-fe44174b2d26.webp` | [sesame-grille-janjlan.webp](public/images/products/sesame-grille-janjlan.webp) | 33 · `photo-33` |
| 16 | `20ce29c7-d9c0-4564-b7d0-d159e5c577da.webp` | [epices-poulet-citron.webp](public/images/products/epices-poulet-citron.webp) | 38 · `photo-38` |
| 17 | `20d646ca-ccf1-4f23-947c-bfd01472635d.webp` | [sirop-dattes-tahalawt.webp](public/images/products/sirop-dattes-tahalawt.webp) | 71 · `photo-71` |
| 18 | `23b12219-d742-44d6-bbe6-eca8690d5f04.webp` | [nafe-moulu.webp](public/images/products/nafe-moulu.webp) | 27 · `photo-27` |
| 19 | `23bece83-92e9-4356-8407-85c7cc443ca0.webp` | [sesame-cru-janjlan.webp](public/images/products/sesame-cru-janjlan.webp) | 32 · `photo-32` |
| 20 | `248db06a-b5e7-4ad4-9c3d-abfed6d95f33.webp` | [sachet-20.webp](public/images/products/sachet-20.webp) | 82 · `photo-82` · identify before sale |
| 21 | `3174ad1e-f96c-49f1-9636-32611a0e3fc5.webp` | [melange-graines.webp](public/images/products/melange-graines.webp) | 34 · `photo-34` |
| 22 | `3475a637-3093-4c7e-91bd-e5cf362260ce.webp` | [epices-kefta.webp](public/images/products/epices-kefta.webp) | 39 · `photo-39` |
| 23 | `347a15ee-c600-45b7-bd40-e2d709880649.webp` | [haricots-blancs.webp](public/images/products/haricots-blancs.webp) | 19 · `photo-19` |
| 24 | `353c28d7-25e3-4e6d-8188-f3a738020018.webp` | [eau-camomille-babonj.webp](public/images/products/eau-camomille-babonj.webp) | 58 · `photo-58` |
| 25 | `36def661-6af8-4720-8e49-c36487f7bde7.webp` | [ail-en-poudre.webp](public/images/products/ail-en-poudre.webp) | 22 · `photo-22` |
| 26 | `3eb7b630-e4c9-412c-aa15-57284a81bbbf.webp` | [eau-de-rose-distillee.webp](public/images/products/eau-de-rose-distillee.webp) | 7 · `photo-08` |
| 27 | `418b840a-06b5-4bd2-a77e-5211c8e19b1b.webp` | [sachet-27.webp](public/images/products/sachet-27.webp) | 83 · `photo-83` · identify before sale |
| 28 | `4193d9f6-dc1e-48bf-8274-21682deeeb0c.webp` | [noix-de-muscade.webp](public/images/products/noix-de-muscade.webp) | 11 · `photo-11` |
| 29 | `4201d4a4-b63f-473a-bcaf-00d739e15d8f.webp` | [farine-zemita.webp](public/images/products/farine-zemita.webp) | 55 · `photo-55` |
| 30 | `478312d6-2e98-447e-a78f-5122fd10c74f.webp` | [vinaigre-de-cidre.webp](public/images/products/vinaigre-de-cidre.webp) | 8 · `photo-09` |
| 31 | `47e74927-4f68-43f4-9951-d10404043668.webp` | [curry.webp](public/images/products/curry.webp) | 41 · `photo-41` |
| 32 | `482bc3dd-bbe5-4269-a8e0-390a5e16b5d9.webp` | [epices-kabsa.webp](public/images/products/epices-kabsa.webp) | 42 · `photo-42` |
| 33 | `4d08a137-da8f-481b-a693-9d979047e0cd.webp` | [rose-eau-huile.webp](public/images/products/rose-eau-huile.webp) | 64 · `photo-64` |
| 34 | `4f7b22cf-b5fe-4bee-bc11-c73cc457a8ff.webp` | [ble-grille.webp](public/images/products/ble-grille.webp) | 53 · `photo-53` |
| 35 | `521db550-db50-470f-a02a-1b9747f35341 (1).webp` | [epices-valence.webp](public/images/products/epices-valence.webp) | 43 · `photo-43` |
| 36 | `521db550-db50-470f-a02a-1b9747f35341.webp` |  | Byte duplicate of source 35 |
| 37 | `53ad5282-6dd1-4775-9b44-5bb3fc233b84.webp` | [sachet-epices-37.webp](public/images/products/sachet-epices-37.webp) | 2 · `photo-03` · assignment provisional |
| 38 | `53c5a766-aac0-4ad4-9541-56a125035b82.webp` | [cannelle-moulue.webp](public/images/products/cannelle-moulue.webp) | 6 · `photo-07` · assignment provisional |
| 39 | `6303d74c-b7d0-4c84-a68a-84b31c2d2517.webp` | [sachet-39.webp](public/images/products/sachet-39.webp) | 84 · `photo-84` · identify before sale |
| 40 | `688d3c28-3f3c-4152-8c4c-c14f310f1d99.webp` | [curcuma-moulu.webp](public/images/products/curcuma-moulu.webp) | 5 · `photo-06` · assignment provisional |
| 41 | `6b9da05f-dd80-439c-8cae-bd5b9bea0692.webp` | [produits-en-tubes.webp](public/images/products/produits-en-tubes.webp) | 12 · `photo-12` · identify before sale |
| 42 | `6ef78ca6-e1d3-45de-bc50-b8f7b114a89d.webp` | [zaatar.webp](public/images/products/zaatar.webp) | 23 · `photo-23` |
| 43 | `6fef1fc0-8cd7-4847-bf26-86f5b595788e.webp` | [beurre-amande-zbda-louz.webp](public/images/products/beurre-amande-zbda-louz.webp) | 67 · `photo-67` |
| 44 | `724624a6-cc0c-404a-aa55-5ece69cb8f63.webp` | [gateaux-assortis.webp](public/images/products/gateaux-assortis.webp) | 73 · `photo-73` |
| 45 | `79870802-a804-4554-9da3-9e638f26fe59.webp` | [huiles-collection-argan-jojoba.webp](public/images/products/huiles-collection-argan-jojoba.webp) | 63 · `photo-63` |
| 46 | `7c1a01aa-bf04-4376-bcd1-ad26435eb2da.webp` | [epices-tacos.webp](public/images/products/epices-tacos.webp) | 44 · `photo-44` |
| 47 | `7ea014dd-731e-45ee-9fa6-53e6f3cda348.webp` | [graines-coriandre-ksbr.webp](public/images/products/graines-coriandre-ksbr.webp) | 29 · `photo-29` |
| 48 | `80e294df-4ddf-4137-a16a-84ca32c6f11f.webp` | [graines-boustani.webp](public/images/products/graines-boustani.webp) | 15 · `photo-15` |
| 49 | `842d4c5b-ee4a-4f79-a76d-4ff3350bca00.webp` | [amandes.webp](public/images/products/amandes.webp) | 65 · `photo-65` |
| 50 | `86657527-52c0-4cf4-878c-1792c7f60ff5.webp` | [soudania.webp](public/images/products/soudania.webp) | 24 · `photo-24` |
| 51 | `86869978-ed10-4895-84c6-fb963f0a0f57.webp` | [anis-vert.webp](public/images/products/anis-vert.webp) | 17 · `photo-17` |
| 52 | `884006d9-2d3c-408d-bf7c-a47ba7af26c6.webp` | [eau-fleur-oranger.webp](public/images/products/eau-fleur-oranger.webp) | 9 · `photo-10` |
| 53 | `898adce3-be1f-450d-88c4-6f388a71c7e9.webp` | [legumes-seches.webp](public/images/products/legumes-seches.webp) | 77 · `photo-77` |
| 54 | `8fc0dbc8-5102-4bca-a24f-991a027c58d3.webp` | [herbes-54.webp](public/images/products/herbes-54.webp) | 85 · `photo-85` · identify before sale |
| 55 | `926b15bc-c428-4200-8cc2-67162af04d7e (1).webp` | [sachet-55.webp](public/images/products/sachet-55.webp) | 86 · `photo-86` · identify before sale |
| 56 | `926b15bc-c428-4200-8cc2-67162af04d7e.webp` |  | Byte duplicate of source 55 |
| 57 | `9650aa5b-28a0-45fb-89e7-97bb8f1f92c9.webp` | [beurre-pistache.webp](public/images/products/beurre-pistache.webp) | 68 · `photo-68` |
| 58 | `97b5eb25-9f76-4302-be8e-5be8ce16d07a.webp` | [epices-soupe.webp](public/images/products/epices-soupe.webp) | 45 · `photo-45` |
| 59 | `9843c05b-be2a-4463-8e5f-fdd7418c61e4.webp` | [herbes-pizza.webp](public/images/products/herbes-pizza.webp) | 46 · `photo-46` |
| 60 | `9869bd95-d734-43f7-b350-1a96f63e5372.webp` | [olives.webp](public/images/products/olives.webp) | 78 · `photo-78` |
| 61 | `9a41dc92-d53f-4151-b76f-96cd12d9be80.webp` | [huile-argan.webp](public/images/products/huile-argan.webp) | 60 · `photo-60` |
| 62 | `9d9fa538-ef18-4e62-974a-080af6251180.webp` | [epices-poisson.webp](public/images/products/epices-poisson.webp) | 47 · `photo-47` |
| 63 | `a1fac6fa-4a52-46c0-b5f7-db8aefa707f4.webp` | [orge-grille-autre.webp](public/images/products/orge-grille-autre.webp) | Alternate for photo-52 |
| 64 | `a7b7c089-7b0d-42eb-a7a1-5c23e8e738ae.webp` | [biscuits-torsades.webp](public/images/products/biscuits-torsades.webp) | 74 · `photo-74` |
| 65 | `aa50bb83-4728-41d9-bea9-1f21d3b9a9e9.webp` | [amlou.webp](public/images/products/amlou.webp) | 69 · `photo-69` |
| 66 | `ac89b70a-38fa-41a9-b73e-6a8618c7eb26.webp` | [briouates-marocaines.webp](public/images/products/briouates-marocaines.webp) | 75 · `photo-75` |
| 67 | `b0578a69-099e-4087-a48b-a117cc3da09d.webp` | [sucre-dattes.webp](public/images/products/sucre-dattes.webp) | 72 · `photo-72` |
| 68 | `b07363fb-9398-4b5b-94eb-752a0a9d290c.webp` | [pois-chiches.webp](public/images/products/pois-chiches.webp) | 20 · `photo-20` |
| 69 | `b1506d73-2bda-4715-bc0f-ee66d6f8c46c.webp` | [gingembre-moulu.webp](public/images/products/gingembre-moulu.webp) | 4 · `photo-05` · assignment provisional |
| 70 | `ba485e6c-f1e6-4fc4-833f-d087996b31d3.webp` | [epices-pommes-de-terre.webp](public/images/products/epices-pommes-de-terre.webp) | 48 · `photo-48` |
| 71 | `bb77c25a-5ecd-4258-aed4-55a06c3a6d8c.webp` | [epices-viande.webp](public/images/products/epices-viande.webp) | 49 · `photo-49` |
| 72 | `bd975b11-b59f-4696-9630-9e3b24ce0176.webp` | [epices-shawarma.webp](public/images/products/epices-shawarma.webp) | 50 · `photo-50` |
| 73 | `c04d3b9b-aba3-4c3b-b32f-259a1a87b2b4.webp` | [fekkas.webp](public/images/products/fekkas.webp) | 76 · `photo-76` |
| 74 | `c0612800-9794-44b2-929f-380f68f31e20.webp` | [cumin-graines.webp](public/images/products/cumin-graines.webp) | 1 · `photo-02` · whole seeds before grinding |
| 75 | `c3493b24-b320-4b58-bf78-e16aef427930.webp` | [graines-moutarde.webp](public/images/products/graines-moutarde.webp) | 30 · `photo-30` |
| 76 | `c368d4e6-f709-4621-881e-2b65a8ca4ffc.webp` | [sachet-76.webp](public/images/products/sachet-76.webp) | 87 · `photo-87` · identify before sale |
| 77 | `c556c3d5-778e-49d4-8c25-3be19cab670e.webp` | [beurre-cacahuete.webp](public/images/products/beurre-cacahuete.webp) | 70 · `photo-70` |
| 78 | `cccdfaf0-42b4-4e59-b4db-31b55450ddd7.webp` | [champignons-noirs.webp](public/images/products/champignons-noirs.webp) | 79 · `photo-79` |
| 79 | `cd09d381-7464-4e44-b97a-fb0379d88099.webp` | [lentilles.webp](public/images/products/lentilles.webp) | 16 · `photo-16` |
| 80 | `cec47ebe-5a20-4e08-b35d-20987da56644.webp` | [semoule-orge.webp](public/images/products/semoule-orge.webp) | 54 · `photo-54` |
| 81 | `cf336074-ddc1-4501-9954-8c8d5034c1eb.webp` | [sachet-81.webp](public/images/products/sachet-81.webp) | 88 · `photo-88` · identify before sale |
| 82 | `d06cba89-2bba-4e57-8d27-49ab7e738d36.webp` | [harissa.webp](public/images/products/harissa.webp) | 80 · `photo-80` |
| 83 | `d930adb4-9c8e-4d72-8d86-64510b6aa042.webp` | [melange-83.webp](public/images/products/melange-83.webp) | 89 · `photo-89` · identify before sale |
| 84 | `dc522d4a-0c30-4963-a841-ce397eb39bac.webp` | [cresson.webp](public/images/products/cresson.webp) | 31 · `photo-31` |
| 85 | `defb37d3-a1c7-42ac-a820-da9a8042d661.webp` | [couscous-ble.webp](public/images/products/couscous-ble.webp) | 57 · `photo-57` |
| 86 | `e46516bc-0bdb-4025-8d6f-9a23f3f13649.webp` | [semoule-zemita.webp](public/images/products/semoule-zemita.webp) | 56 · `photo-56` |
| 87 | `ea02fbfc-8d09-48c3-b6f8-87ad33be03b4.webp` | [sachet-87.webp](public/images/products/sachet-87.webp) | 90 · `photo-90` · identify before sale |
| 88 | `eb666ec3-b4d7-4c56-b427-9224d47ef298.webp` | [sel-rose-himalaya.webp](public/images/products/sel-rose-himalaya.webp) | 13 · `photo-13` |
| 89 | `f1edd136-d2bf-4e8e-bc12-529385dac1b1.webp` | [tahmira.webp](public/images/products/tahmira.webp) | 25 · `photo-25` |
| 90 | `f377e24b-70cf-4b4e-b110-d113f83f750d.webp` | [herbes-pates.webp](public/images/products/herbes-pates.webp) | 51 · `photo-51` |
| 91 | `f427fcf3-fe91-46cd-802a-538d4d9d0d36.webp` | [huile-jojoba.webp](public/images/products/huile-jojoba.webp) | 61 · `photo-61` |
| 92 | `f530e6d0-73fc-4ccb-90a7-03cb42cab22d.webp` | [graines-fenouil.webp](public/images/products/graines-fenouil.webp) | 14 · `photo-14` |
| 93 | `f956ee76-1da6-4b92-9f6f-a0e4a35bce08 (1).webp` | [huile-rose.webp](public/images/products/huile-rose.webp) | 62 · `photo-62` |
| 94 | `watermarked_img_9252278925889054583.webp` |  | Watermarked. Held for rights review |
