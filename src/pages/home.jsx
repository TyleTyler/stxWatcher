import React, { useState, useRef, useEffect, useLayoutEffect } from 'react'
import goldenBull from '../assets/goldenBull.png'
import {useTradingContext} from "../contexts/useTradingContext"
import Search from "../components/search"
import HomePageTickerView from "../components/homePageTickerView"

export default function Home() {
  
  const {searchMode, tickerList, setSearchMode} = useTradingContext()

  useEffect(() => {
  if (searchMode) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}, [searchMode]);


    return (
    <section className='overflow-x-hidden overflow-y-auto h-[75%] w-15/16 absolute mt-8 right-1/2 translate-x-1/2'>
      <div className='w-full h-fit flex flex-col gap-y-5.5'>
          {tickerList.map(ticker=>(
            <HomePageTickerView tickerSymbol={ticker} />
          ))}
      </div>
      <button
        onClick={() => setSearchMode(!searchMode)}
        id='searchButton'
        className='py-2.5 px-2 mt-8 ml-8 defaultText defaultButton'
      >
        Search for Chart Symbol+
      </button>
      

      {searchMode && (
        <Search/>
      )}
    </section>
  );
}
