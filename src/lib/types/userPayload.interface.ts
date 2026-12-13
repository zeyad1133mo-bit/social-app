import { JwtPayload } from "jsonwebtoken";
import { IUser } from "../../app/user/interface/user.nterface";
export type TUserPayload = JwtPayload & Partial<IUser>;