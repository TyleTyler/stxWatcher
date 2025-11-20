import React from "react";
import Nav from "./components/navigation";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import {TradingContextProvider} from "./contexts/tradingContext"

export default function Main() {
  return (
    <TradingContextProvider>
        <BrowserRouter>
          <Nav />
          <Routes>
            <Route path="/" element={<Home />} />
            {/* <Route path="/news" element={<News />} /> */}
            {/* <Route path="/settings" element={<Settings />} /> */}
          </Routes>

        </BrowserRouter>
    </TradingContextProvider>
  )
}
