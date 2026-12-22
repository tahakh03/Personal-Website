# tahakh03.github.io/Personal-Website

My portfolio. React, TypeScript and Tailwind, built with Vite.

The map on the front page is a real A* search running in the browser:
`src/city.ts` generates a street network, `src/search.ts` finds the route, and
`src/RouteMap.tsx` draws it. All text lives in `src/content.ts`.

    npm install
    npm run dev      # local preview
    npm run deploy   # build and publish to GitHub Pages
