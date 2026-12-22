import { z } from 'zod';

export const toggleReactionSchema = z.object({
    refId: z.string().min(1),
    onModel: z.enum(['Post', 'Comment']),
    type: z.enum(['Like', 'Love', 'Care', 'Angry']),
});
