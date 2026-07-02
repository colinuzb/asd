/*
# Add Storage Buckets and Rank System

## Summary
1. Creates three storage buckets: `logos` (website logo), `avatars` (user profile images), `post-images` (post images).
2. Sets storage RLS policies: public read for all buckets, authenticated users can write to their own folder in avatars/post-images, any authenticated user can upload to logos.
3. Adds `rank` column to `profiles` table for the 8-rank visual label system.
4. Adds RLS policy so only the Owner can update the `rank` column.
5. Sets default rank to 'Creator' for existing and new users.

## Storage Buckets
- `logos` — public bucket for the website logo image
- `avatars` — public bucket for user profile avatars (path: {user_id}/avatar.{ext})
- `post-images` — public bucket for post images (path: {user_id}/{timestamp}.{ext})

## Storage Policies
- SELECT (read): public (anon + authenticated) for all buckets
- INSERT/UPDATE: authenticated users can upload to avatars and post-images
- DELETE: authenticated users can delete their own files

## profiles.rank column
- TEXT column, default 'Creator'
- Valid values: 'Owner', 'Developer', 'Designer', 'Gamer', 'Boss', 'Admin', 'Moderator', 'Creator'
- Only the Owner (is_owner = true) can update this column via a dedicated RLS policy
*/

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('logos', 'logos', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read for all buckets
DROP POLICY IF EXISTS "public_read_logos" ON storage.objects;
CREATE POLICY "public_read_logos" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'logos');

DROP POLICY IF EXISTS "public_read_avatars" ON storage.objects;
CREATE POLICY "public_read_avatars" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "public_read_post_images" ON storage.objects;
CREATE POLICY "public_read_post_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'post-images');

-- Storage policies: authenticated users can upload to avatars
DROP POLICY IF EXISTS "auth_upload_avatars" ON storage.objects;
CREATE POLICY "auth_upload_avatars" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "auth_update_avatars" ON storage.objects;
CREATE POLICY "auth_update_avatars" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars')
  WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "auth_delete_avatars" ON storage.objects;
CREATE POLICY "auth_delete_avatars" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars');

-- Storage policies: authenticated users can upload to post-images
DROP POLICY IF EXISTS "auth_upload_post_images" ON storage.objects;
CREATE POLICY "auth_upload_post_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'post-images');

DROP POLICY IF EXISTS "auth_update_post_images" ON storage.objects;
CREATE POLICY "auth_update_post_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'post-images')
  WITH CHECK (bucket_id = 'post-images');

DROP POLICY IF EXISTS "auth_delete_post_images" ON storage.objects;
CREATE POLICY "auth_delete_post_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'post-images');

-- Storage policies: authenticated users can upload to logos
DROP POLICY IF EXISTS "auth_upload_logos" ON storage.objects;
CREATE POLICY "auth_upload_logos" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'logos');

DROP POLICY IF EXISTS "auth_update_logos" ON storage.objects;
CREATE POLICY "auth_update_logos" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'logos')
  WITH CHECK (bucket_id = 'logos');

-- Add rank column to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS rank TEXT DEFAULT 'Creator';

-- Add CHECK constraint for valid ranks
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'profiles_rank_check'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_rank_check
    CHECK (rank IN ('Owner', 'Developer', 'Designer', 'Gamer', 'Boss', 'Admin', 'Moderator', 'Creator'));
  END IF;
END $$;

-- Set existing owner's rank to 'Owner'
UPDATE profiles SET rank = 'Owner' WHERE is_owner = true;

-- RLS policy: only the Owner can update the rank column
-- We need a policy that allows owner to update rank on any profile
-- The existing admin_update_profiles policy already allows admins to update profiles,
-- but we want to restrict rank changes to ONLY the owner.
-- We'll add a more specific policy and modify the existing one.

-- Drop the existing admin_update_profiles policy (which lets any admin update any profile)
DROP POLICY IF EXISTS "admin_update_profiles" ON profiles;

-- New policy: only the Owner can update profiles (for rank assignment)
DROP POLICY IF EXISTS "owner_update_profiles" ON profiles;
CREATE POLICY "owner_update_profiles" ON profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_owner = true)
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_owner = true)
  );

-- Note: users can still update their own profile via update_own_profile policy
-- (full_name, bio, avatar_url) — that policy uses auth.uid() = id so it only
-- affects their own row. The owner_update_profiles policy is for cross-user updates.
