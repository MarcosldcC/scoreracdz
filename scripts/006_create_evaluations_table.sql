-- Create evaluations table
CREATE TABLE IF NOT EXISTS public.evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  area evaluation_area NOT NULL,
  judge_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status evaluation_status NOT NULL DEFAULT 'PENDING',
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_completion CHECK (
    (status = 'COMPLETED' AND completed_at IS NOT NULL) OR
    (status != 'COMPLETED' AND completed_at IS NULL)
  ),
  CONSTRAINT valid_start CHECK (
    (status IN ('IN_PROGRESS', 'COMPLETED') AND started_at IS NOT NULL) OR
    (status NOT IN ('IN_PROGRESS', 'COMPLETED') AND started_at IS NULL)
  )
);

-- Create unique constraint for team-area-judge combinations
CREATE UNIQUE INDEX evaluations_team_area_judge_unique ON public.evaluations(team_id, area, judge_id);

-- Enable RLS
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for evaluations
CREATE POLICY "Judges can view their own evaluations" ON public.evaluations
  FOR SELECT USING (judge_id = auth.uid());

CREATE POLICY "Judges can manage their own evaluations" ON public.evaluations
  FOR ALL USING (
    judge_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('JUDGE', 'ADMIN')
    )
  );

CREATE POLICY "Admins can manage all evaluations" ON public.evaluations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_evaluations_updated_at BEFORE UPDATE ON public.evaluations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
