import { container } from "tsyringe";
import { UserService } from "../../app/user/services/user.service";
import { UserController } from "../../app/user/controllers/user.controller";
import { UserRepository } from "../../app/user/repositories/user.repository";
import { PostService } from "../../app/post/services/post.service";
import { PostController } from "../../app/post/controllers/post.controller";
import { PostRepository } from "../../app/post/repositories/post.repository";
import { FirebaseProvider } from "../../pkg/notification/firebase";
import { s3CloudProvider } from "../cloud/init";
import { cacheProvider } from "../cache/init";
import { mailjetProvider, nodemailerProvider } from "../email/init";
import { TOKENS } from "./tokens";



// Service
container.registerSingleton(TOKENS.UserService, UserService);
container.registerSingleton(TOKENS.PostService, PostService);



// Controller 
container.registerSingleton(TOKENS.UserController, UserController);
container.registerSingleton(TOKENS.PostController, PostController);



// Repository
container.registerSingleton(TOKENS.UserRepository,UserRepository);
container.registerSingleton(TOKENS.PostRepository,PostRepository);



// utils
container.registerSingleton(TOKENS.NotificationProvider, FirebaseProvider);
container.registerInstance(TOKENS.CloudinaryProvider, s3CloudProvider);
container.registerInstance(TOKENS.CacheProvider, cacheProvider);
container.registerInstance(TOKENS.MailProvider, mailjetProvider);
container.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
container.registerSingleton(TOKENS.FirebaseProvider, FirebaseProvider);



export default container;