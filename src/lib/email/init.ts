import {MailjetProvider} from "../../pkg/notification/mailjet.js";
import { NodeMailerProvider } from "../../pkg/notification/nodeMailer.js";
import {env} from "../config/env.js";
import { FirebaseProvider } from "../../pkg/notification/firebase.js";
import fs from 'node:fs';
import path from 'node:path';


// initialize mailjet provider
export const mailjetProvider = new MailjetProvider({
    apiKey: env.mailjet.apiKey,
    apiSecret: env.mailjet.apiSecret,
    fromEmail: env.mailjet.fromEmail,
    fromName: env.mailjet.fromName,
})

// initialize nodemailer provider
export const nodemailerProvider = new NodeMailerProvider(env.nodemailer);

// initialize firebase provider
const credentialsFile = 'social-app-3a7e5-firebase-adminsdk-fbsvc-ccf80cf092.json';
const localCredentialsPath = path.resolve(__dirname, '../config', credentialsFile);
const firebaseCredentialsPath = fs.existsSync(localCredentialsPath)
  ? localCredentialsPath
  : path.resolve(process.cwd(), 'src/lib/config', credentialsFile);
export const firebaseAdminCredentials = JSON.parse(fs.readFileSync(firebaseCredentialsPath, { encoding: 'utf-8' }))
export const firebaseProvider = new FirebaseProvider(firebaseAdminCredentials);
