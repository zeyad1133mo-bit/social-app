import {MailjetProvider} from "../../pkg/notification/mailjet.js";
import { NodeMailerProvider } from "../../pkg/notification/nodeMailer.js";
import {env} from "../config/env.js";

export const mailjetProvider = new MailjetProvider({
    apiKey: env.mailjet.apiKey,
    apiSecret: env.mailjet.apiSecret,
    fromEmail: env.mailjet.fromEmail,
    fromName: env.mailjet.fromName,
})

export const nodemailerProvider = new NodeMailerProvider(env.nodemailer)