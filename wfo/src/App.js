import './App';
import React, { Component } from "react";
import { createRoot } from 'react-dom/client';
import { HttpLink } from "@apollo/client";
import PageTabs from "./components/PageTabs";

// Importing the Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';

// client for the graphql
import { ApolloClient, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

class App extends Component {

  constructor(props) {
    super(props);
    this.state = {
      page: "home",
      item: null,
      user: null
    };

    // set up an client to 
    this.graphClient = new ApolloClient({

    link: new HttpLink({ 
        uri: process.env.REACT_APP_GRAPHQL_ENDPOINT,
        credentials: "include",
        headers: {
          "wfo_access_token": process.env.REACT_APP_GRAPHQL_ACCESS_TOKEN
        }
      }),
      cache: new InMemoryCache(),
      "devtools.enabled": true
    });

  } // end constructor


  render() {
    return (
      <div className="App">
        <ApolloProvider client={this.graphClient}>
          <PageTabs />
        </ApolloProvider>
      </div>
    );
  }

}

export default App;
