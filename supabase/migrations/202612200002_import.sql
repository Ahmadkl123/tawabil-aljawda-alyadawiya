-- Replace a product and its children atomically. Existing inventory must still match
-- the editor's snapshot, so new purchases cannot be lost during a manual edit.
create function public.write_products(batch jsonb, previous jsonb) returns void language plpgsql set search_path=public,pg_temp as $$
declare p jsonb; sku text; current_rows jsonb;
begin
 for p in select value from jsonb_array_elements(batch) order by value->>'id' loop
 sku:=p->>'id';
 if previous is not null then
  perform 1 from products where id=sku for update;
  if not found then raise exception 'missing'; end if;
  perform 1 from product_variants where product=sku order by id for update;
  select jsonb_object_agg(id,stock) into current_rows from product_variants where product=sku;
  if current_rows is distinct from previous then raise exception 'changed'; end if;
  update products set name=p->'name',description=p->'description',category=p->>'category',
   details=p->'details',active=(p->>'active')::boolean,featured=(p->>'featured')::boolean where id=sku;
  delete from product_variants where product=sku;
  delete from product_images where product=sku;
 else
  insert into products(id,name,description,category,details,active,featured)
  values(sku,p->'name',p->'description',p->>'category',p->'details',(p->>'active')::boolean,(p->>'featured')::boolean);
 end if;
 insert into product_variants(id,product,grams,price,sale,stock)
 select sku||'-'||grams,sku,grams,price,sale,stock from jsonb_to_recordset(p->'variants') v(grams int,price int,sale int,stock int);
 insert into product_images(product,url,position)
 select sku,value,ordinality-1 from jsonb_array_elements_text(p->'images') with ordinality;
 end loop;
end$$;
revoke all on function public.write_products from public,anon,authenticated;
