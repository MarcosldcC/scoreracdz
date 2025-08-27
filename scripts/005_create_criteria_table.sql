-- Create evaluation criteria table
CREATE TABLE IF NOT EXISTS public.criteria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  area evaluation_area NOT NULL,
  max_score INTEGER NOT NULL DEFAULT 100,
  weight DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  tournament_id UUID NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_max_score CHECK (max_score > 0 AND max_score <= 1000),
  CONSTRAINT valid_weight CHECK (weight > 0 AND weight <= 10.00)
);

-- Create unique constraint for criteria names within tournaments and areas
CREATE UNIQUE INDEX criteria_name_area_tournament_unique ON public.criteria(name, area, tournament_id);

-- Enable RLS
ALTER TABLE public.criteria ENABLE ROW LEVEL SECURITY;

-- RLS Policies for criteria
CREATE POLICY "Anyone can view criteria for active tournaments" ON public.criteria
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.tournaments 
      WHERE id = tournament_id AND status = 'ACTIVE'
    )
  );

CREATE POLICY "Admins can manage all criteria" ON public.criteria
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_criteria_updated_at BEFORE UPDATE ON public.criteria
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
