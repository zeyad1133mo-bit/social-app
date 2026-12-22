import { GraphQLBoolean, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from 'graphql';
import { createHandler } from 'graphql-http/lib/use/express';
import { GQLUserType } from './types/User';
import { userResolver } from './resolvers/user.resolver';
import { addPostResolver } from './resolvers/post.resolver';
import { GQLPostResponse } from './types/Post';

const query = new GraphQLObjectType({
    name: 'RootQuery',
    fields: {
        user: {
            type: GQLUserType,
            args: { id: { type: GraphQLString } },
            resolve: userResolver
        }
    }
});
const mutation = new GraphQLObjectType({
    name: 'RootMutation',
    fields: {
        addPost: {
            resolve: addPostResolver,
            args: {
                content: { type: new GraphQLNonNull(GraphQLString) },
                allowsComments: { type: GraphQLBoolean }
            },
            type: GQLPostResponse
        },
        updatePost: {
            resolve: () => {
            },
            args: {},
            type: GraphQLString
        }
    }
})
const schema = new GraphQLSchema({
    query: query,
    mutation: mutation
});

export const graphqlHandler = createHandler({
    schema,
    context: (req: any) => {
        return {
            headers: req.headers,
        }
    },
});
