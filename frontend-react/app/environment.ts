// import type { Image_photography_types } from "@photographer-project/types";

export const environment = {
    production: Boolean(process.env.NEXT_PUBLIC_PRODUCTION),
    domainURL: process.env.NEXT_PUBLIC_DOMAIN_URL,
    apiInternalServerURL: process.env.API_INTERNAL_SERVER_URL,
    apiServerURL: process.env.NEXT_PUBLIC_API_SERVER_URL,
    webSocketServerURL: process.env.NEXT_PUBLIC_WS_SERVER_URL,
    locales: [
        { code: 'ru', title: 'Русский' }, 
        { code: 'en', title: 'English'}
    ],
    defaultLocale: 'ru',
    // photographyTypes: Image_photography_types,
    photographyTypes: {
        individual: "individual",
        children: "children",
        wedding: "wedding",
        family: "family"
    },
    signOps: [ 'up', 'in' ]
};