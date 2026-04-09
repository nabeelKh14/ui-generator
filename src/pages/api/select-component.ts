import type { NextApiRequest, NextApiResponse } from 'next';
import { selectComponent, SelectionCriteria, ComponentRecommendation } from '../../planner/componentSelectionEngine';
import { InformationType } from '../../schemas/CinematicInfographicSpec';

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse<ComponentRecommendation | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { informationType, priority, duration, performanceBudget, visualIntensity, stylePreset } = req.body as SelectionCriteria;

    if (!informationType || !Object.values(InformationType).includes(informationType)) {
      return res.status(400).json({ error: 'Valid informationType is required' });
    }

    if (typeof priority !== 'number' || priority < 1 || priority > 10) {
      return res.status(400).json({ error: 'Priority must be between 1 and 10' });
    }

    if (typeof duration !== 'number' || duration <= 0) {
      return res.status(400).json({ error: 'Valid duration is required' });
    }

    const recommendation = selectComponent({
      informationType,
      priority,
      duration,
      performanceBudget: performanceBudget || 3,
      visualIntensity: visualIntensity || 2,
      stylePreset: stylePreset || 'data-documentary'
    });

    res.status(200).json(recommendation);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
}
