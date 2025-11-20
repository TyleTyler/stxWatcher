// TradingViewWidget.jsx
import React, { useEffect, useRef, memo } from 'react';

function TradingView4Hour({ticker}) {
  const container = useRef();

  useEffect(() => {
    const currentContainer = container.current;
    if (currentContainer) {
      currentContainer.innerHTML = '';
    }
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = `{
      "allow_symbol_change": false,
      "calendar": false,
      "details": false,
      "hide_side_toolbar": true,
      "hide_top_toolbar": true,
      "hide_legend": true,
      "hide_volume": true,
      "hotlist": false,
      "interval": "240",
      "locale": "en",
      "save_image": true,
      "style": "1",
      "symbol": "${ticker}",
      "theme": "dark",
      "timezone": "Etc/UTC",
      "backgroundColor": "#0F0F0F",
      "gridColor": "rgba(242, 242, 242, 0.06)",
      "watchlist": [],
      "withdateranges": false,
      "compareSymbols": [],
      "studies": [],
      "autosize": true
    }`;
    if (currentContainer) {
      currentContainer.appendChild(script);
    }
    // Clean up on unmount
    return () => {
      if (currentContainer) {
        currentContainer.innerHTML = '';
      }
    };
  }, [ticker]);

  return (
    <div style={{height: "50vh", width: "50vw"}}>
      <div className="tradingview-widget-container" ref={container} style={{ height: "100%", width: "100%" }}>
        <div className="tradingview-widget-container__widget" style={{ height: "calc(100% - 32px)", width: "100%" }}></div>
      </div>

    </div>
  );
}

export default memo(TradingView4Hour);
