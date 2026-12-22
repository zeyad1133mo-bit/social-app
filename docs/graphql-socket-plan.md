# GraphQL & Socket.io Implementation Plan

Reference for adding GraphQL + real-time chat to the Social App backend. All logic follows the existing code patterns (DI container, zod validation, error handler, cache invalidation, repository → service → controller → route layering).

---

## 1. GraphQL as Agnostic Protocol + Express Setup

### Dependencies to install

```bash
npm install graphql graphql-helix
# or: npm install graphql @graphql-yoga/graphql-server
```

### Files to create

| File | Purpose |
|------|---------|
| `src/lib/graphql/context.ts` | Extract & verify JWT from `Authorization: Bearer <token>` header; attach `user` to GraphQL context |
| `src/app/graphql/index.ts` | GraphQL handler factory mounted on Express |
| `src/app/graphql/schema.ts` | Merged typeDefs from all feature modules |
| `src/app/graphql/resolvers.ts` | Merged resolvers from all feature modules |

### Changes to existing files

| File | Change |
|------|--------|
| `src/app.ts` | Add GraphQL middleware **before** routes (like CORS). Mount GraphQL at `/graphql` |
| `src/lib/di/container.ts` | Register any new GraphQL-specific services if needed |

### Context & Auth pattern

```typescript
// src/lib/graphql/context.ts
import { Request } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AppError } from '../error/app-error';
import { env } from '../config/env';

export interface GraphQLContext {
    user?: { sub: string; userName: string };
    req: Request;
}

export function graphqlContext({ req }: { req: Request }): GraphQLContext {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { user: undefined, req };
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
        return {
            user: { sub: payload.sub, userName: payload.userName },
            req,
        };
    } catch {
        return { user: undefined, req };
    }
}
```

**Auth enforcement in resolvers:**
```typescript
if (!context.user) {
    throw new GraphQLError('Unauthenticated', {
        extensions: { code: 'UNAUTHENTICATED' },
    });
}
```

---

## 2. GraphQL Endpoint & Arguments

| Item | Value |
|------|-------|
| Endpoint | `POST /graphql` |
| Playground (optional) | `GET /graphql` |
| Auth header | `Authorization: Bearer <jwt>` |
| Context user | `context.user` = `{ sub, userName }` |

**Error format (GraphQLError):**
```json
{
  "errors": [
    {
      "message": "Unauthenticated",
      "extensions": { "code": "UNAUTHENTICATED" },
      "path": ["createPost"]
    }
  ]
}
```

**Error codes to use:**
- `UNAUTHENTICATED` — missing/invalid JWT
- `FORBIDDEN` — user not owner of resource
- `NOT_FOUND` — post/comment/notification not found
- `BAD_USER_INPUT` — validation failure

---

## 3. GraphQL Folder Structure — Types & Resolvers

```
src/app/graphql/
├── index.ts              # GraphQL handler factory, mount on Express
├── schema.ts             # Merged typeDefs
├── resolvers.ts          # Merged resolvers
├── context.ts            # Auth context extraction (graphqlContext)
├── types/
│   ├── User.ts           # User object type + input
│   ├── Post.ts           # Post object type + input
│   ├── Comment.ts        # Comment object type + input (+ replies field)
│   ├── Notification.ts   # Notification object type + input
│   └── Message.ts        # Message object type + input (chat history)
├── queries/
│   ├── me.ts             # Query.me — current user profile
│   ├── profile.ts        # Query.profile — user profile by id
│   ├── feed.ts           # Query.feed — posts (following + own, paginated, sorted by createdAt)
│   ├── post.ts           # Query.post — single post by id
│   ├── comments.ts       # Query.comments — post comments with nested replies
│   ├── notifications.ts  # Query.notifications — user notifications + unread count
│   └── messages.ts       # Query.messages — chat history between two users
└── mutations/
    ├── createPost.ts
    ├── updatePost.ts
    ├── deletePost.ts
    ├── createComment.ts
    ├── updateComment.ts
    ├── deleteComment.ts
    ├── markNotificationSeen.ts
    ├── markAllNotificationsSeen.ts
    └── sendMessage.ts
```

### TypeDefs (following existing code logic)

```graphql
type User {
  id: ID!
  userName: String!
  email: String!
  isPrivate: Boolean!
  profilePicturePath: String
  followers: [User!]!
  following: [User!]!
}

type Post {
  id: ID!
  content: String!
  userId: ID!
  user: User!
  commentsCount: Int!
  reactionsCount: Int!
  allowedComments: Boolean!
  createdAt: String!
}

type Comment {
  id: ID!
  postId: ID!
  userId: ID!
  user: User!
  content: String!
  parentId: ID
  replies: [Comment!]!
  reactionsCount: Int!
  createdAt: String!
}

type Notification {
  notification_id: ID!
  recipient_id: ID!
  sender_id: ID!
  type: String!
  target_id: ID!
  target_type: String!
  is_seen: Boolean!
  created_at: String!
}

type Message {
  id: ID!
  sender_id: ID!
  receiver_id: ID!
  content: String!
  created_at: String!
  is_read: Boolean!
}

type PostFeed {
  posts: [Post!]!
  total: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
}

type CommentFeed {
  comments: [Comment!]!
  total: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
}

type NotificationFeed {
  notifications: [Notification!]!
  total: Int!
  unread: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
}

type MessageFeed {
  messages: [Message!]!
  total: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
}

type Query {
  me: User!
  profile(id: ID!): User
  feed(page: Int, limit: Int): PostFeed!
  post(id: ID!): Post
  comments(postId: ID!, page: Int, limit: Int): CommentFeed!
  notification(id: ID!): Notification
  notifications(page: Int, limit: Int): NotificationFeed!
  unreadNotificationCount: Int!
  messages(userId: ID!, page: Int, limit: Int): MessageFeed!
}

type Mutation {
  createPost(content: String!, allowedComments: Boolean): Post!
  updatePost(id: ID!, content: String!): Post!
  deletePost(id: ID!): Boolean!
  createComment(postId: ID!, content: String!, parentId: ID): Comment!
  updateComment(id: ID!, content: String!): Comment!
  deleteComment(id: ID!): Boolean!
  markNotificationSeen(id: ID!): Notification!
  markAllNotificationsSeen: Boolean!
  sendMessage(receiverId: ID!, content: String!): Message!
}
```

### Resolvers pattern (delegate to existing services)

Each resolver calls the existing service layer that's already built:

| Resolver | Calls | Notes |
|----------|-------|-------|
| `Query.me` | `userService.getProfile(sub, sub)` | From context.user.sub |
| `Query.profile` | `userService.getProfile(id, sub)` | Privacy rules applied in service |
| `Query.feed` | `postService.getPosts(sub, page, limit)` | Paginated, sorted by createdAt DESC |
| `Query.post` | `postService.getPostById(id)` | |
| `Query.comments` | `commentService.getPostComments(postId, page, limit)` | Returns nested replies |
| `Query.notifications` | `notificationService.getMyNotifications(sub, page, limit)` | |
| `Query.unreadNotificationCount` | `notificationService.getUnreadCount(sub)` | |
| `Query.messages` | `chatService.getHistory(userId, otherId, page, limit)` | Chat history |
| `Mutation.createPost` | `postService.createPost(sub, content, allowedComments)` | |
| `Mutation.updatePost` | `postService.updatePost(id, sub, content)` | Owner only |
| `Mutation.deletePost` | `postService.deletePost(id, sub)` | Owner only |
| `Mutation.createComment` | `commentService.createComment(postId, sub, content, parentId)` | |
| `Mutation.updateComment` | `commentService.updateComment(id, sub, content)` | Owner only |
| `Mutation.deleteComment` | `commentService.deleteComment(id, sub)` | Owner or post owner |
| `Mutation.markNotificationSeen` | `notificationService.markAsRead(id, sub)` | |
| `Mutation.markAllNotificationsSeen` | `notificationService.markAllAsRead(sub)` | |
| `Mutation.sendMessage` | `chatService.sendMessage(sub, receiverId, content)` | Save to MongoDB |

### Field resolvers (nested/populated fields)

| Field | Resolves via |
|-------|-------------|
| `Post.user` | `userRepository.findById(post.userId)` |
| `Comment.user` | `userRepository.findById(comment.userId)` |
| `Comment.replies` | `commentRepository.findReplies(comment.id, page, limit)` |
| `Notification.sender` | `userRepository.findById(notification.sender_id)` |

---

## 4. Socket.io / Real-Time Chat

### Dependencies

```bash
npm install socket.io
# @types/socket.io is usually bundled or install separately
```

### Files to create

| File | Purpose |
|------|---------|
| `src/app/chat/models/message.model.ts` | Message schema (senderId, receiverId, content, is_read, created_at) |
| `src/app/chat/repositories/message.repository.ts` | saveMessage, getHistory, markAsRead |
| `src/app/chat/services/chat.service.ts` | sendMessage, getHistory |
| `src/lib/socket/socket.ts` | Socket.io server setup with auth middleware |

### Message model

```typescript
const messageSchema = new Schema({
    sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    receiver_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, trim: true },
    is_read: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
}, { timestamps: false });

schema.index({ sender_id: 1, receiver_id: 1, created_at: -1 });
schema.index({ receiver_id: 1, is_read: 1 });
```

### Socket events

| Event | Direction | Description |
|-------|-----------|-------------|
| `connection` | Client → Server | Authenticate via `handshake.auth.token`, join `user:<userId>` room |
| `disconnect` | Client → Server | Emit `user_offline` |
| `send_message` | Client → Server | `{ receiverId, content }` → save to MongoDB → emit `new_message` to `user:<receiverId>` room only |
| `new_message` | Server → Client | Delivered to receiver's room only |
| `typing` | Client → Server | `{ receiverId }` → forward `user_typing` to `user:<receiverId>` room only |
| `user_typing` | Server → Client | Delivered to receiver's room |
| `user_online` | Server → Client | Emitted on connect |
| `user_offline` | Server → Client | Emitted on disconnect |

### Socket auth middleware (`io.use`)

```typescript
io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
        return next(new Error('Unauthorized'));
    }
    try {
        const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
        socket.data.userId = payload.sub;
        socket.data.userName = payload.userName;
        next();
    } catch {
        next(new Error('Unauthorized'));
    }
});
```

### Room pattern

- Each user joins room `user:<userId>` on connect
- Private messages emitted **only** to `user:<receiverId>` room (never `io.emit`)
- Typing events forwarded only to target user's room

### Changes to existing files

| File | Change |
|------|--------|
| `src/app.ts` | Attach Socket.io to HTTP server; mount GraphQL middleware |
| `src/lib/di/container.ts` | Register `MessageRepository`, `ChatService` |

---

## 5. Notification CRUD with Seen Mark

### Current state

The existing `Notification` model uses `is_read` (boolean, default `false`).

### Decision

**Keep `is_read` in the DB** (already used by comment/delete cascades). Expose it as `is_seen` in GraphQL responses. Optionally add `is_seen` as a separate DB field if you want distinct semantics.

### New endpoints (REST)

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `PATCH` | `/api/notifications/:id/seen` | Mark single notification as seen | Yes |
| `PATCH` | `/api/notifications/seen-all` | Mark all notifications as seen | Yes |

### New GraphQL mutations

```graphql
type Mutation {
  markNotificationSeen(id: ID!): Notification!
  markAllNotificationsSeen: Boolean!
}
```

### Service methods to add (`notification.service.ts`)

| Method | Description |
|--------|-------------|
| `markAsSeen(id, userId)` | Set `is_read = true` for single notification (alias of `markAsRead`) |
| `markAllAsSeen(userId)` | Set `is_read = true` for all notifications (alias of `markAllAsRead`) |

### Triggers (already implemented)

| Action | Trigger | Notification Type |
|--------|---------|-------------------|
| Follow user | `createFriendRequest` accepted | `FOLLOW` → target user |
| Comment on post | `createComment` | `COMMENT` → post owner |
| Reply to comment | `createComment` with `parentId` | `REPLY` → parent comment owner |

### Delete behavior (already implemented)

- **Manual delete**: Not yet implemented (optional)
- **Auto-delete**: When a comment is deleted, all notifications with `target_id` matching the comment/reply IDs are deleted via `notificationService.deleteByTargets(allIds)`

---

## 7. DI Container Updates

Add to `src/lib/di/container.ts`:

```typescript
import { MessageRepository } from "../../app/chat/repositories/message.repository";
import { ChatService } from "../../app/chat/services/chat.service";

// Repository
container.registerSingleton(TOKENS.MessageRepository, MessageRepository);

// Service
container.registerSingleton(TOKENS.ChatService, ChatService);
```

Add to `src/lib/di/tokens.ts`:

```typescript
MessageRepository: Symbol('MessageRepository'),
ChatService: Symbol('ChatService'),
```

---

## 8. Summary of Files to Create/Modify

### Create

```
src/app/graphql/index.ts
src/app/graphql/schema.ts
src/app/graphql/resolvers.ts
src/app/graphql/context.ts
src/app/graphql/types/User.ts
src/app/graphql/types/Post.ts
src/app/graphql/types/Comment.ts
src/app/graphql/types/Notification.ts
src/app/graphql/types/Message.ts
src/app/graphql/queries/me.ts
src/app/graphql/queries/profile.ts
src/app/graphql/queries/feed.ts
src/app/graphql/queries/post.ts
src/app/graphql/queries/comments.ts
src/app/graphql/queries/notifications.ts
src/app/graphql/queries/unreadNotificationCount.ts
src/app/graphql/queries/messages.ts
src/app/graphql/mutations/createPost.ts
src/app/graphql/mutations/updatePost.ts
src/app/graphql/mutations/deletePost.ts
src/app/graphql/mutations/createComment.ts
src/app/graphql/mutations/updateComment.ts
src/app/graphql/mutations/deleteComment.ts
src/app/graphql/mutations/markNotificationSeen.ts
src/app/graphql/mutations/markAllNotificationsSeen.ts
src/app/graphql/mutations/sendMessage.ts
src/app/chat/models/message.model.ts
src/app/chat/repositories/message.repository.ts
src/app/chat/services/chat.service.ts
src/lib/socket/socket.ts
src/lib/graphql/context.ts
```

### Modify

| File | Change |
|------|--------|
| `src/app.ts` | Add GraphQL middleware before routes; attach Socket.io to HTTP server |
| `src/routes.ts` (or `src/app.ts`) | Mount GraphQL endpoint at `/graphql` |
| `src/lib/di/container.ts` | Register `MessageRepository`, `ChatService` |
| `src/lib/di/tokens.ts` | Add `MessageRepository`, `ChatService` tokens |
| `src/app/notification/services/notification.service.ts` | Optional: add `markAsSeen` / `markAllAsSeen` aliases |
| `src/app/notification/routes/notification.router.ts` | Optional: add `/seen` and `/seen-all` routes |
| `src/app/notification/controllers/notification.controller.ts` | Optional: add seen controller methods |

---

## Recommended Order

1. **GraphQL setup** (steps 1-3) — builds on existing services, no new DB models
2. **Socket.io chat** (step 4) — requires new `Message` model + repository + service
3. **Notification seen mark** (step 5) — optional alias of existing `is_read`

Switch to Build mode when ready to implement, and specify which step to start with.