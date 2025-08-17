-- Enable Row Level Security on flood_zones table
ALTER TABLE public.flood_zones ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access to flood zones (since this is public flood data)
CREATE POLICY "Allow public read access to flood zones" 
ON public.flood_zones 
FOR SELECT 
USING (true);