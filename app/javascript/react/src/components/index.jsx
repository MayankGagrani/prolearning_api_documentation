import React from "react";
import { BrowserRouter } from "react-router-dom";
import { createRoot } from "react-dom/client";
// import App from "./App";

const App = () => <div>Hello, React 18.3.1!</div>;

const root = createRoot(document.getElementById("root"));
root.render(

    <BrowserRouter>
      <App />
   
    </BrowserRouter>
  
);

