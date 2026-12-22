# tahakh03.github.io/Personal-Website

My portfolio. React, TypeScript and Tailwind, built with Vite.

The page is a drive through a made-up city. Scrolling moves the car, and every
road it takes is found by A* running in the browser.

- `src/city.ts` generates the street network
- `src/search.ts` is A* and Dijkstra
- `src/tour.ts` places the stops and links them with A*
- `src/world.ts` draws it all in 3D with three.js
- `src/App.tsx` and `src/content.ts` hold the text

    npm install
    npm run dev      # local preview
    npm run deploy   # build and publish to GitHub Pages
