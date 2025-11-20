import React, { useEffect, useRef, useState, memo } from 'react';

function TickerView({ tickerSymbol }) {
  const container = useRef();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!tickerSymbol) return;

    if (container.current) {
      container.current.innerHTML = ''; // Clear previous widget
      setHasError(false);

      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js';
      script.type = 'text/javascript';
      script.async = true;
      script.textContent = JSON.stringify({
        symbol: tickerSymbol,
        colorTheme: 'dark',
        isTransparent: false,
        locale: 'en',
        width: '100%',
      });
      container.current.appendChild(script);

      const observer = new MutationObserver((mutationsList) => {
        for (const mutation of mutationsList) {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(node => {
              if (node.nodeType === 1) { // Element node
                // Check for data-name="error-card" attribute
                if (node.querySelector('[data-name="error-card"]')) {
                  setHasError(true);
                }
                // Also check if the node itself has the error class
                if (node.classList && node.classList.contains('errorCard__message-S9sXvhAu')) {
                  setHasError(true);
                }
              }
            });
          }
        }
      });

      observer.observe(container.current, { childList: true, subtree: true });

      return () => {
        observer.disconnect();
        if (container.current) container.current.innerHTML = '';
      };
    }
  }, [tickerSymbol]);

  if (hasError) {
    return (
      <div style={{ color: 'red', padding: '1rem', border: '1px solid red' }}>
        Ticker symbol &quot;{tickerSymbol}&quot; is not supported by TradingView.
      </div>
    );
  }

  return (
    <div className="tradingview-widget-container" ref={container}>
      <div className="tradingview-widget-container__widget"></div>
    </div>
  );
}

export default memo(TickerView);
