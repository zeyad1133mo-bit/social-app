 import { IUser } from "../../app/user/interface/user.nterface";
 import { JwtPayload } from "jsonwebtoken";
 export declare module 'express-serve-static-core' {
    interface Request {
        user: Partial<IUser> & JwtPayload & { sub: string };
    }
}