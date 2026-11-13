# wfo-backbone-ui

This is a React Bootstrap based UI for experts to edit the World Flora Online taxonomy.

It is a pure Javascript / HTML frontend that calls a GraphQL API that is provided by the application in the wfo-backbone-management repository.


## Authentication and Authorization

Everything interacting with the GraphQL API has be authenticated. At the base level the UI has an API access token specified as part of the build. This is included in the code and is therefore insecure but can be rotated with each build if required. The access token only allows enough access to enable a more formal method of authentication using a handshake with the [ORCID system](https://orcid.org/). Once a user has authenticated using their ORCID account they can read data but then require a level of authorization from another logged in user to make changes.

## In Development

### `npm start`

Runs the app in the development mode. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits. You will also see any lint errors in the console.

### `npm run build`

Builds the app for production to the `build` folder. It correctly bundles React in production mode and optimizes the build for the best performance. The build is minified and the filenames include the hashes. Your app is ready to be deployed!

### Node Packages

Required packages are defined in `package.json`. These should be kept up to date with each development cycle by running `npm update` and fixing any deprecation or error warnings in the code. The `package-lock.json` is checked in and will allow the main branch of the code to always be built.



