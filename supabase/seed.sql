-- =============================================================================
-- WishNest Sample Seed Data (Phase 4)
-- Run this in Supabase Dashboard -> SQL Editor AFTER signing up in the app.
--
-- What this script does:
-- 1. Finds your most recently created user in auth.users.
--    (If you have multiple accounts, replace the user lookup below with:
--     select id into target_user_id from auth.users where email = 'you@example.com';)
-- 2. Looks up your default categories by name (Home, Electronics, Books, etc.).
-- 3. Inserts 6 sample wishes with Indian Rupee (INR) prices, all 5 priority
--    levels, photos, optional links, and 1 fulfilled ("got") item.
-- =============================================================================

do $$
declare
  target_user_id uuid;
  cat_home uuid;
  cat_electronics uuid;
  cat_books uuid;
  cat_clothes uuid;
  cat_creativity uuid;
  cat_food uuid;
begin
  -- Pick the most recently created account
  select id
    into target_user_id
    from auth.users
   order by created_at desc
   limit 1;

  if target_user_id is null then
    raise exception 'No user found in auth.users. Please sign up in the app first, then re-run this script.';
  end if;

  -- Look up the user's categories (created automatically by handle_new_user)
  select id into cat_home        from public.categories where user_id = target_user_id and name = 'Home'              limit 1;
  select id into cat_electronics from public.categories where user_id = target_user_id and name = 'Electronics'       limit 1;
  select id into cat_books       from public.categories where user_id = target_user_id and name = 'Books'             limit 1;
  select id into cat_clothes     from public.categories where user_id = target_user_id and name = 'Clothes and shoes' limit 1;
  select id into cat_creativity  from public.categories where user_id = target_user_id and name = 'Creativity'        limit 1;
  select id into cat_food        from public.categories where user_id = target_user_id and name = 'Food'              limit 1;

  -- Insert 6 realistic sample wishes (5 wanted + 1 got)
  insert into public.wishes (
    user_id,
    name,
    description,
    link,
    price,
    currency,
    image_url,
    category_id,
    priority,
    status
  )
  values
    (
      target_user_id,
      'Sony WH-1000XM5 Wireless Headphones',
      'Industry-leading active noise cancellation with 30-hour battery life for deep work and travel.',
      'https://www.amazon.in/s?k=Sony+WH-1000XM5',
      29990,
      'INR',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      cat_electronics,
      'need_it_badly',
      'wanted'
    ),
    (
      target_user_id,
      'Warm Minimalist Desk Lamp',
      'Dimmable warm LED ambient lamp with touch dimmer to cozy up the evening study corner.',
      'https://www.ikea.com/in/en/',
      4999,
      'INR',
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      cat_home,
      'want_so_bad',
      'wanted'
    ),
    (
      target_user_id,
      'Nike Air Force 1 Low White Sneakers',
      'Classic everyday sneakers that pair effortlessly with denim, cargos, and weekend outfits.',
      'https://www.nike.com/in/',
      7495,
      'INR',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      cat_clothes,
      'would_be_nice',
      'wanted'
    ),
    (
      target_user_id,
      'Artisan Darjeeling & Matcha Tea Sampler',
      'A curated tasting box of first-flush Darjeeling, ceremonial matcha, and spiced Assam chai.',
      null, -- Intentionally left null so you can see cards without an "Open link" button
      1250,
      'INR',
      'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80',
      cat_food,
      'just_a_wish',
      'wanted'
    ),
    (
      target_user_id,
      'Fujifilm X100VI Compact Camera',
      'Dream everyday street-photography camera with classic film simulations and tactile dials.',
      'https://www.fujifilm.com/in/en',
      159999,
      'INR',
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      cat_creativity,
      'dream_big',
      'wanted'
    ),
    (
      target_user_id,
      'The Design of Everyday Things (Hardcover)',
      'Don Norman''s timeless classic on human-centered design — great addition to the bookshelf.',
      'https://www.amazon.in/s?k=The+Design+of+Everyday+Things',
      899,
      'INR',
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
      cat_books,
      'would_be_nice',
      'got'
    );
end $$;
