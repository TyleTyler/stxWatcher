import React, { useState, useRef, useEffect } from 'react';
import { useTradingContext } from "../contexts/useTradingContext";

export default function Search() {
  const [sliceSize, setSliceSize] = useState(50);
  const [filteredSymbols, setFilteredSymbols] = useState([]);
  const [symbolsToDisplay, setSymbolsToDisplay] = useState([]); // This state holds the actual symbols being rendered
  const searchResultsRef = useRef(null);
  const progressBarRef = useRef(null);
  // Removed unused state: const [filterOptions, setFilterOptions] = useState();
  const [searchTerm, setSearchTerm] = useState('');

  // Destructure values from context
  const { symbolList, searchMode, setSearchMode, setTickerList, tickerList } = useTradingContext();

  // Helper function to filter out unsupported types for the TradingView widget
  // You can expand this list based on what specific symbol.type or source_id values
  // from your symbolList are causing issues with TradingView's single-quote widget.
  const filterUnsupportedTypes = (list) => {
    if (!list) return [];
    const unsupportedTypes = ['Economic Data', 'Index', 'Bond'];
    return list.filter(symbol => !unsupportedTypes.includes(symbol.type));
  };

  // Effect to handle changes in searchTerm or symbolList
  // This effect is responsible for calculating the full filtered list and the initial slice
  useEffect(() => {
    if (!symbolList) {
      // If symbolList is not yet loaded, clear filteredSymbols and symbolsToDisplay
      setFilteredSymbols([]);
      setSymbolsToDisplay([]);
      return;
    }

    // 1. Apply initial type filtering
    const baseSymbols = filterUnsupportedTypes(symbolList);
    let newFilteredSymbols;

    // 2. Apply search term filtering
    if (searchTerm === '') {
      newFilteredSymbols = baseSymbols;
    } else {
      newFilteredSymbols = baseSymbols.filter(symbol => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        return (
          symbol.symbol.toLowerCase().includes(lowerCaseSearchTerm) ||
          symbol.description.toLowerCase().includes(lowerCaseSearchTerm)
        );
      });
    }

    // 3. Update the filteredSymbols state (the complete list after search)
    setFilteredSymbols(newFilteredSymbols);

    // 4. Reset sliceSize and update symbolsToDisplay with the initial slice
    // This ensures symbolsToDisplay is always based on the *latest* filteredSymbols
    setSliceSize(50); // Reset slice size for new search/filter operation
    setSymbolsToDisplay(newFilteredSymbols.slice(0, 50));

    // console.log("Updated symbolsToDisplay (initial slice):", newFilteredSymbols.slice(0, 50));

  }, [searchTerm, symbolList]); // Dependencies: re-run when search term or full symbol list changes

  // Effect to handle changes in sliceSize (for infinite scrolling)
  // This effect is solely responsible for extending the displayed list
  useEffect(() => {
    // Ensure filteredSymbols is available before slicing
    if (filteredSymbols.length > 0) {
      setSymbolsToDisplay(filteredSymbols.slice(0, sliceSize));
      // console.log("Updated symbolsToDisplay (scrolling):", filteredSymbols.slice(0, sliceSize));
    } else if (searchTerm === '' && symbolList) {
      // If no search term, and symbolList is available, ensure initial unfiltered slice is shown
      setSymbolsToDisplay(filterUnsupportedTypes(symbolList).slice(0, sliceSize));
    } else {
        setSymbolsToDisplay([]); // No symbols to display if filteredSymbols is empty and no search term or symbolList
    }
  }, [sliceSize, filteredSymbols, searchTerm, symbolList]); // Dependencies: re-run when slice size or filtered list changes

  // Effect for scroll progress bar
  useEffect(() => {
    const searchResultsElement = searchResultsRef.current;
    const progressBarElement = progressBarRef.current;

    if (!progressBarElement || !searchResultsElement) return;

    const updateProgressBar = () => {
      const scrollTop = searchResultsElement.scrollTop;
      const scrollHeight = searchResultsElement.scrollHeight - searchResultsElement.clientHeight;

      let scrollProgress = 0;
      if (scrollHeight > 0) {
        scrollProgress = (scrollTop / scrollHeight) * 100;
      }

      progressBarElement.style.transform = `scaleY(${scrollProgress / 100})`;
      progressBarElement.style.transformOrigin = `top`;
    };

    searchResultsElement.addEventListener('scroll', updateProgressBar);
    updateProgressBar(); // Call once to set initial state

    return () => {
      searchResultsElement.removeEventListener('scroll', updateProgressBar);
    };
  }, [searchMode]); // searchMode is a good dependency here as it controls visibility

  return (
    
    <div
      className=" width-8/9 height-8/9 fixed inset-0 z-20 flex items-center justify-center"
      onClick={() => {
        setSearchMode(false);
        setSearchTerm('');
        setSliceSize(50); // Reset slice size when closing search
      }}
    >
      <div
        className='searchSection
          bg-[#532C28] z-30 absolute w-6/9 h-8/9
          rounded-2xl border-2 border-[#1E1E1E]
          flex flex-col
        '
        onClick={e => e.stopPropagation()}
      >
        <div className='w-fit h-fit p-[1rem] text-2xl font-bold text-[#EEC148] '>
          Symbol Searcher
        </div>

        <div className='w-full h-fit flex flex-col items-center justify-center'>
          <hr className=' w-full h-[1px] bg-gray-500'/>
          <div className="p-[10px] relative w-full flex flex-col items-start">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="#A78937"
              className="absolute left-1.5 size-6 mb-1 ml-1"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <svg className="cursor-pointer size-6 absolute right-1.5 size-6 mb-1 ml-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#A78937">
              <path d="M18.75 12.75h1.5a.75.75 0 0 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM12 6a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 6ZM12 18a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 12 18ZM3.75 6.75h1.5a.75.75 0 1 0 0-1.5h-1.5a.75.75 0 0 0 0 1.5ZM5.25 18.75h-1.5a.75.75 0 0 1 0-1.5h1.5a.75.75 0 0 1 0 1.5ZM3 12a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 3 12ZM9 3.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5ZM12.75 12a2.25 2.25 0 1 1 4.5 0 2.25 2.25 0 0 1-4.5 0ZM9 15.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" />
            </svg>

            <input onChange={(e) => {
              setSearchTerm(e.target.value);
            }} type='text' className='text-[#A78937] searchBar pl-10 w-full' />
          </div>
          <hr className='w-full h-[1px] bg-gray-500'/>
        </div>

        <div
          ref={searchResultsRef}
          onScroll={(e) => {
            // Check if scrolled to bottom (within 10 pixels tolerance)
            if (e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight - 10) {
              console.log('Reached bottom, loading more...');
              // Only increase sliceSize if there are more filtered symbols to load
              if (sliceSize < filteredSymbols.length) {
                setSliceSize(prev => prev + 50);
              }
            }
          }}
          id="searchResults"
          className='mt-2 w-full h-[23rem] flex flex-col items-center overflow-x-hidden overflow-y-auto'
        >
          <div ref={progressBarRef} className='progressBar' />

          {
            symbolsToDisplay.length > 0 ? (
              symbolsToDisplay.map((symbol, index) => (
                <div className='text-[#EEC148] w-full h-fit flex flex-col items-center justify-center' key={symbol.symbol || index}>
                  <div
                    onClick={() => {
                      let tickerSymbol = `${symbol.source_id}:${symbol.symbol.toUpperCase()}`;
                      setTickerList(prevTickerList =>
                        prevTickerList.includes(tickerSymbol)
                          ? prevTickerList.filter(ticker => ticker !== tickerSymbol)
                          : [...prevTickerList, tickerSymbol]
                      );
                      setSearchMode(false);
                      setSearchTerm('');
                      setSliceSize(50); // Reset slice size when closing
                    }}
                    className='searchResultItem cursor-pointer ml-2 h-[4rem] w-full flex'
                  >
                    <div className=' p-5 h-fit w-3/4 flex items-center justify-start'>
                      <div className='h-fit w-1/3' >{symbol.symbol}</div>
                      <div className='h-fit w-fit'>{symbol.description}</div>
                    </div>

                    <div className='flex flex-col h-fit '>
                      <div className='h-fit w-fit flex gap-1.5 items-center justify-center'>
                        Types:
                        <div> {symbol.type} </div>
                        {Array.isArray(symbol.typespecs) && symbol.typespecs.map((typeSpec, typeIndex) => (
                          <div key={typeIndex} className='text-sm text-gray-400'>
                            , {typeSpec}
                          </div>
                        ))}
                      </div>
                      <div> Exchange: {symbol.exchange} </div>
                    </div>
                  </div>
                  <hr className='w-full h-[1px] bg-gray-500 opacity-20'/>
                </div>
              ))
            ) : (
              <div className="text-gray-400 mt-8">
                {searchTerm ? "No matching symbols found or unsupported type." : "Loading symbols..."}
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
}
