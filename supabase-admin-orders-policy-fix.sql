-- Enable admin read access to all orders for Admin panel analytics and operations.
-- Run once in Supabase SQL Editor.

DROP POLICY IF EXISTS "Admin orders" ON orders;

CREATE POLICY "Admin manage orders"
ON orders
FOR ALL
USING (
  EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  )
);
