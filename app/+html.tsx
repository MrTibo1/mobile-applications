import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';
import { colors } from '../src/theme/colors';

// This file is web-only and used to configure the root HTML for every
// web page during static rendering.
// The contents of this function only run in Node.js environments and
// do not have access to the DOM or browser APIs.
export default function Root({ children }: PropsWithChildren) {
    const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

    return (
        <html lang="en" {...htmlAttributes}>
        <head>
            <meta charSet="utf-8" />
            <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
            <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
            <meta name="theme-color" content={colors.primary} />
            <meta name="apple-mobile-web-app-capable" content="yes" />
            <meta name="apple-mobile-web-app-status-bar-style" content="default" />
            <title>Household Manager</title>

            {/* Link the PWA manifest file. */}
            <link rel="manifest" href="/manifest.json" />
            <link rel="icon" type="image/png" sizes="192x192" href="/household-icon-192.png" />
            <link rel="icon" type="image/svg+xml" href="/household-icon.svg" />
            <link rel="apple-touch-icon" href="/household-icon-192.png" />

            {/*
          Disable body scrolling on web. This makes ScrollView components work closer to how they do on native.
          However, body scrolling is often nice to have for mobile web. If you want to enable it, remove this line.
        */}
            <ScrollViewStyleReset />

            {/* Add any additional <head> elements that you want globally available on web... */}
            {headNodes}
        </head>
        <body {...bodyAttributes}>
        {children}
        {bodyNodes}
        </body>
        </html>
    );
}
