-- Create scores table
CREATE TABLE IF NOT EXISTS public.scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id UUID NOT NULL REFERENCES public.evaluations(id) ON DELETE CASCADE,
  criteria_id UUID NOT NULL REFERENCES public.criteria(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT valid_score CHECK (score >= 0)
);

-- Create unique constraint for evaluation-criteria combinations
CREATE UNIQUE INDEX scores_evaluation_criteria_unique ON public.scores(evaluation_id, criteria_id);

-- Enable RLS
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;

-- RLS Policies for scores
CREATE POLICY "Judges can manage scores for their evaluations" ON public.scores
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.evaluations 
      WHERE id = evaluation_id AND judge_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all scores" ON public.scores
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

CREATE POLICY "Anyone can view scores for completed evaluations in active tournaments" ON public.scores
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.evaluations e
      JOIN public.teams t ON e.team_id = t.id
      JOIN public.tournaments tour ON t.tournament_id = tour.id
      WHERE e.id = evaluation_id 
        AND e.status = 'COMPLETED'
        AND tour.status = 'ACTIVE'
    )
  );

-- Create trigger for updated_at
CREATE TRIGGER update_scores_updated_at BEFORE UPDATE ON public.scores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
