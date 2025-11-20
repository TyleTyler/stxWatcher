import React, { useState, useRef, useEffect } from 'react'
import TickerView from './tradingViewTickerView'
import NewsWidget from './symbolNews'

export default function HomePageTickerView({ tickerSymbol }) {
  const [showChart, setShowChart] = useState(false)
  const [info, setInfo] = useState(false)
  const containerRef = useRef(null)
  const hoverTimeout = useRef(null)
  const [reported, setReported] = useState(false)


  const handleReport = () => {
    if (reported) return // Prevent multiple reports
    setInfo(false) // Hide info tooltip
    setReported(true)
    
    // setTimeout(() => {
    //   setReported(false)
    // }, 2000) // Reset after 3 seconds
  }

  useEffect(() => {
    const node = containerRef.current
    if (!node) return

    const handleMouseEnter = () => {
      clearTimeout(hoverTimeout.current)
      hoverTimeout.current = setTimeout(() => {
        setInfo(true)
      }, 500)
    }

    const handleMouseLeave = () => {
      clearTimeout(hoverTimeout.current)
      // small delay to allow interaction inside tooltip
      hoverTimeout.current = setTimeout(() => {
        setInfo(false)
      }, 200)
    }

    node.addEventListener('mouseenter', handleMouseEnter)
    node.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      clearTimeout(hoverTimeout.current)
      node.removeEventListener('mouseenter', handleMouseEnter)
      node.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return (
    <div className="w-full gap-[1rem] bg-[red] h-fit flex items-center justify-between">
      {reported && <div className='absolute w-1/2 h-1/2 bg-[white] '>



      </div>}
      <div className="w-1/4 gap-y -1.5 h-full flex flex-col">
        <button
          className="defaultButton defaultText py-2.5 px-2 mb-1"
          onClick={() => setShowChart(!showChart)}
        >
          Show Chart for {tickerSymbol.substring(tickerSymbol.indexOf(':') + 1)}
        </button>
        <TickerView tickerSymbol={tickerSymbol} />
      </div>
      <div className="w-3/4 h-full flex flex-col">
        <NewsWidget tickerSymbol={tickerSymbol} />
      </div>
      {/* Hover-aware container */}
      <div ref={containerRef} className="relative w-fit h-fit self-end flex flex-col items-start cursor-pointer">
        <div className="flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="#EEC148"
            className="size-4"
          >
            <path
              fillRule="evenodd"
              d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 0 1 .67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 1 1-.671-1.34l.041-.022ZM12 9a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z"
              clipRule="evenodd"
            />
          </svg>
          <div className="defaultText text-[0.7rem] text-[#EEC148] ml-1">
            Symbol Not Popping up?
          </div>
        </div>
        {info && (
          <div onClick={handleReport} className="defaultText w-fit absolute bottom-10 left-0 bg-[#fff9f9b8] text-black text-[0.6rem] p-2 rounded z-10 shadow-md space-y-1">
            <p>
              Please report this ticker to the developer. It may not be supported by TradingView.
            </p>
            <button
              className="bg-yellow-300 text-black px-2 py-0.5 rounded text-[0.6rem] hover:bg-yellow-400"
            >
              Report This
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
