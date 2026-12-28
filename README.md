# GETTING STARTED
## Installing
- Download, fork or clone repo
- cd to repo directory
- Run npm install
- Run npm start
- Utilize the Search function to search for places nearby

## API
- Google Maps
- Foursquare

## Configuration
Set these in `.env.local`, or in the Vercel project settings:

| Variable | Used for |
| --- | --- |
| `FOURSQUARE_API_KEY` | Location search (server-side only) |
| `VITE_GOOGLE_MAPS_API_KEY_DEMO` | Google Maps. Without it an error message is shown in place of the map |
| `VITE_MAP_ID_DEMO` | Google Maps cloud style |
| `FOURSQUARE_EXTRA_FIELDS` | Optional, e.g. `hours,photos,attributes`. Adds open/closed pins, the Open now and Drive-thru filters, and photos where data exists. Foursquare may bill these at a higher rate |
| `VITE_DEMO` | Optional. `true` always uses sample data |

`/api/places` is a Vercel function, so run `npx vercel dev` for live data locally.
With `npm start` alone, open `/?demo` to preview the UI with sample data and no
Foursquare key.

The app asks for the visitor's location on load (HTTPS or localhost only) and starts
in Charlotte, NC otherwise.

`api/places.js` narrows results to smoothie shops and juice bars. Adjust
`isSmoothiePlace` there to widen or tighten what counts.

# RESOURCES
- Hero Image
Tangerine Newt on Unsplash: https://unsplash.com/photos/sliced-lemon-on-brown-bread-63jVvJAIfpI
- Map Setup
google-maps-react by FullStackReact
NPMJS: https://www.npmjs.com/package/google-maps-react
FullStackReact: https://www.fullstackreact.com/articles/how-to-write-a-google-maps-react-component/#the-map-container-component
- Map Theme
Two Tone from SnazzyMaps: https://snazzymaps.com/style/8076/two-tone
- SideBar UI and Basic Setup
MaterialUI: https://material-ui.com
https://github.com/mui-org/material-ui/blob/master/docs/src/pages/demos/drawers/ResponsiveDrawer.js
- Search Functionality
MDN: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#attr-value
Stefan Age: https://dev.to/sage911/how-to-write-a-search-component-with-suggestions-in-react-d20
Stack Overflow: https://stackoverflow.com/questions/51310609/unable-to-retrieve-the-input-field-of-material-ui-using-refs-in-react-js
https://stackoverflow.com/questions/12699300/move-google-map-center-javascript-api
- Alerts
Sweet Alert: https://sweetalert.js.org/guides/
- Map Error:
Doug Brown: https://youtu.be/NVAVLCJwAAo
- Fetch response check:
Google: https://developers.google.com/web/updates/2015/03/introduction-to-fetch
- getDerivedStateFromProps
ReactJS: https://reactjs.org/blog/2018/03/27/update-on-async-rendering.html#examples


This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.<br>
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br>
You will also see any lint errors in the console.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
