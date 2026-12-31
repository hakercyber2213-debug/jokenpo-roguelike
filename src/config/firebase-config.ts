import appletConfig from '../../firebase-applet-config.json';

export const FIREBASE_CONFIG = {
    apiKey: appletConfig.apiKey,
    appId: appletConfig.appId,
    authDomain: appletConfig.authDomain,
    messagingSenderId: appletConfig.messagingSenderId,
    projectId: appletConfig.projectId,
    storageBucket: appletConfig.storageBucket,
    firestoreDatabaseId: appletConfig.firestoreDatabaseId
};
