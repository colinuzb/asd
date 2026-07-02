/*
# Add image_path column to posts table

## Summary
Adds an `image_path` column to the `posts` table to store the storage path of the uploaded image.
This is used by the "Allow Download" feature to download the original uploaded image
with correct quality and filename.

## Changes
- `posts.image_path` (TEXT, default '') — stores the storage object path (e.g. "{user_id}/{timestamp}.png")
*/

ALTER TABLE posts ADD COLUMN IF NOT EXISTS image_path TEXT DEFAULT '';
