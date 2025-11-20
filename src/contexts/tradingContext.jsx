import React, { createContext, useContext, useState, useEffect } from 'react';
import symbolsJson from '../assets/tickerList.json'

export const TradingContext = createContext(null); // Default value can be anything, often null or an initial state object.

export function TradingContextProvider({ children }) {
  const [searchMode, setSearchMode] = useState(false)
  const [tickerList, setTickerList] = useState([])


  useEffect(()=>{
    console.log(tickerList)
  }, [tickerList])


  const contextValue = {
    searchMode, 
    setSearchMode,
    tickerList,
    setTickerList,
    symbolList: symbolsJson
  };

  return (
    <TradingContext.Provider value={contextValue}>
      {children}
    </TradingContext.Provider>
  );
}