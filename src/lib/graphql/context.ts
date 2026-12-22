import { Request } from 'express';

export interface GraphQLContext {
    headers: Record<string, string | string[] | undefined>;
    req: Request;
}

export function graphqlContext(req: Request): GraphQLContext {
    return {
        headers: req.headers,
        req,
    };
}
