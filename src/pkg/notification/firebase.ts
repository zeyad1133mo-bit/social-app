import { INotificationProvider } from "./notification.interface.js";
import {App, cert, initializeApp} from "firebase-admin/app"
import { getMessaging,Message } from "firebase-admin/messaging";


export class FirebaseProvider implements INotificationProvider{
private readonly client: App;

constructor(config: any){
this.client = initializeApp({
    credential: cert(config)
});
}

// to => fcm token
// title => 'welcome'
// body => 'welcome to our app'

async send(to: string, title: string, body: string): Promise<void>{
const message : Message = {
    token: to,
    notification: {
        title,
        body,
    }
}
await getMessaging(this.client).send(message)
}
}


