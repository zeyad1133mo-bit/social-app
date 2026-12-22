import "reflect-metadata";
import { container } from "tsyringe";
import { UserService } from "../../app/user/services/user.service";
import { UserController } from "../../app/user/controllers/user.controller";
import { UserRepository } from "../../app/user/repositories/user.repository";
import { AuthService } from "../../app/authentication/services/authentication.service";
import { AuthController } from "../../app/authentication/controllers/authentication.controller";
import { AuthRepository } from "../../app/authentication/repositories/authentication.repository";
import { PostService } from "../../app/post/services/post.service";
import { PostController } from "../../app/post/controllers/post.controller";
import { PostRepository } from "../../app/post/repositories/post.repository";
import { CommentService } from "../../app/comment/services/comment.service";
import { CommentController } from "../../app/comment/controllers/comment.controller";
import { CommentRepository } from "../../app/comment/repositories/comment.repository";
import { NotificationService } from "../../app/notification/services/notification.service";
import { NotificationController } from "../../app/notification/controllers/notification.controller";
import { NotificationRepository } from "../../app/notification/repositories/notification.repository";
import { RequestRepository } from "../../app/user/repositories/request.repository";
import { FriendListRepository } from "../../app/user/repositories/friend-list.repository";
import { BlockListRepository } from "../../app/user/repositories/block-list.repository";
import { MessageRepository } from "../../app/chat/repositories/message.repository";
import { ChatService } from "../../app/chat/services/chat.service";
import { ReactionService } from "../../app/reaction/services/reaction.service";
import { ReactionController } from "../../app/reaction/controllers/reaction.controller";
import { ReactionRepository } from "../../app/reaction/repositories/reaction.repository";
import { s3CloudProvider } from "../cloud/init";
import { cacheProvider } from "../cache/init";
import { mailjetProvider, nodemailerProvider } from "../email/init";
import { FirebaseProvider } from "../../pkg/notification/firebase";
import { TOKENS } from "./tokens";



// Service
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);
container.registerSingleton(TOKENS.AuthService, AuthService);
container.registerSingleton(TOKENS.CommentService, CommentService);
container.registerSingleton(TOKENS.NotificationService, NotificationService);
container.registerSingleton(TOKENS.ChatService, ChatService);
container.registerSingleton(TOKENS.ReactionService, ReactionService);
container.registerSingleton(TOKENS.ReactionController, ReactionController);
container.registerSingleton(TOKENS.ReactionRepository, ReactionRepository);



// Controller 
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);
container.registerSingleton(TOKENS.AuthController, AuthController);
container.registerSingleton(TOKENS.CommentController, CommentController);
container.registerSingleton(TOKENS.NotificationController, NotificationController);



// Repository
container.registerSingleton(TOKENS.UserRepository,UserRepository);
container.registerSingleton(TOKENS.PostRepository,PostRepository);
container.registerSingleton(TOKENS.AuthRepository,AuthRepository);
container.registerSingleton(TOKENS.CommentRepository,CommentRepository);
container.registerSingleton(TOKENS.NotificationRepository,NotificationRepository);
container.registerSingleton(TOKENS.RequestRepository,RequestRepository);
container.registerSingleton(TOKENS.FriendListRepository,FriendListRepository);
container.registerSingleton(TOKENS.BlockListRepository,BlockListRepository);
container.registerSingleton(TOKENS.MessageRepository,MessageRepository);



// utils
container.registerInstance(TOKENS.CloudinaryProvider, s3CloudProvider);
container.registerInstance(TOKENS.CacheProvider, cacheProvider);
container.registerInstance(TOKENS.MailProvider, mailjetProvider);
container.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
container.registerSingleton(TOKENS.FirebaseProvider, FirebaseProvider);



export default container;